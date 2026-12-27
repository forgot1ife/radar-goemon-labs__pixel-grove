window.pixelBatch("6161-mono",[
function(){
const vanity_stool_mono = (() => {
  // 丸いドレッサー椅子　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#10101a"), W = C("#fffffb");
  const legs = layer(() => {
    group(K, () => { curve([78,74],[71,103],[78,127], 8, 6, tone(0.55)); ell(78, 129, 5, 4, W); }, 2);
    ring(78, 106, 33, 10, 0, 6, K); ring(78, 106, 33, 10, 0, 2, W);
    for (const s of [-1, 1]) {
      const P = (x, y) => [78 + x * s, y];
      group(K, () => {
        curve(P(32, 72), P(61, 98), P(37, 121), 13, 9, W);
        curve(P(37, 121), P(27, 134), P(46, 138), 9, 7, W);
        ell(78 + 47 * s, 138, 7, 5, W);
      }, 2);
      curve(P(35, 74), P(61, 98), P(40, 120), 2, 2, s > 0 ? K : hatch(2, 1));
      curve(P(37, 123), P(30, 133), P(45, 137), 1, 1, K);
      ring(78 + 36 * s, 82, 5, 5, 0, 1, K); px(78 + 36 * s, 82, K);
      ell(78 + 47 * s, 139, 3, 2, hatch(2, 0));
    }
  }, 0);
  const side = tone((x, y) => clamp(0.34 + Math.abs(x - 62) / 70 + (y - 62) / 90, 0, 0.95));
  function paint(t) {
    const p = Math.min(1, t / 24), rot = Math.PI * p * p * (3 - 2 * p);
    stamp(legs);
    group(K, () => { ell(78, 68, 51, 19, side); rect(27, 46, 103, 23, side); }, 3);
    ring(78, 68, 51, 19, 0, 7, K, 1); ring(78, 68, 50, 18, 0, 3, W, 1);
    ring(78, 68, 50, 18, 0, 1, hatch(5, 0, 2), 1);
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3 + Math.PI / 6;
      if (Math.sin(a) > 0.08) {
        const x = Math.round(78 + 51 * Math.cos(a)), y = Math.round(46 + 19 * Math.sin(a));
        curve([x, y + 2],[x + 3, y + 10],[x, y + 19], 3, 3, K); line(x + 3, y + 5, x + 3, y + 14, 1, W);
      }
    }
    ell(78, 46, 51, 19, K); ell(78, 46, 49, 17, tone((x, y) => clamp(0.06 + (x - 60) / 190 + (y - 40) / 80, 0, 0.6)));
    ring(78, 46, 43, 14, 0, 1, hatch(4, 0, 2));
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
      curve([78 + 6 * c, 46 + 2 * s],[78 + 18 * c - 3 * s, 46 + 6 * s + 2 * c],[78 + 30 * c, 46 + 11 * s], 2, 1, K);
      ell(78 + 30 * c, 46 + 11 * s, 4, 3, K); px(77 + 30 * c, 45 + 11 * s, W); px(78 + 30 * c, 45 + 11 * s, W);
    }
    ell(78, 46, 5, 3, K); rect(76, 45, 2, 1, W);
    if (t < 26) {
      const sx = 18 + t * 5;
      for (let y = 30; y <= 62; y++) {
        const x = Math.round(sx + (46 - y) * 0.8), dy = (y - 46) / 17;
        for (let k = 0; k < 8; k++) if (k !== 5 && Math.pow((x + k - 78) / 48, 2) + dy * dy < 0.93) px(x + k, y, W);
      }
    }
    const r = Math.round(10 * Math.max(0, Math.sin((t - 22) * Math.PI / 16)));
    if (r > 1) star(122, 25, r, W, K);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vanity_stool_mono;
},
function(){
const anemometer_cups_mono = (() => {
  // 三杯式の風速計　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;
  const sph = (cx, cy, rx, ry, k = 0.9, b = -0.2) => {
    const l = lit(cx, cy, rx, ry);
    return tone((x, y) => (1 - l(x, y)) * k + b);
  };

  const K = C("#10101a"), W = C("#fffffb");
  const stand = layer(() => {
    group(K, () => rect(73, 39, 11, 41, W), 2);
    rect(80, 39, 4, 41, tone(0.6)); line(76, 42, 76, 78, 1, hatch(3, 0, 2));
    group(K, () => { rect(68, 128, 21, 9, W); rect(50, 137, 57, 8, K); }, 2);
    rect(80, 128, 9, 9, hatch(3, 1)); line(54, 139, 100, 139, 2, W);
    group(K, () => ell(78, 105, 29, 29, tone((x, y) => clamp(0.45 + (x - 78) / 80 + (y - 105) / 80, 0, 0.9))), 3);
    curve([54,100],[58,82],[76,79], 3, 1, W);
    ell(78, 105, 23, 23, K); ell(78, 105, 21, 21, W);
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI * (0.8 + i * 0.0778), r = i % 3 ? 17 : 14;
      line(78 + r * Math.cos(a), 105 + r * Math.sin(a), 78 + 19 * Math.cos(a), 105 + 19 * Math.sin(a), 1, K);
    }
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.9 + i * 0.033); px(78 + 16 * Math.cos(a), 105 + 16 * Math.sin(a), K); px(78 + 17 * Math.cos(a), 105 + 17 * Math.sin(a), K); }
    rect(71, 116, 15, 6, K); rect(73, 118, 2, 2, W); rect(77, 118, 2, 2, W); rect(81, 118, 2, 2, W);
  }, 0);
  function cup(x, y, a) {
    const s = Math.sin(a), c = Math.cos(a);
    if (Math.abs(s) > 0.55) {
      const dir = s > 0 ? -1 : 1, sh = sph(x, y, 17, 17, 1.0, -0.12);
      group(K, () => ell(x, y, 16, 16, (p, q) => (p - x) * dir >= 0 ? sh(p, q) : 0), 3);
      ell(x, y, 5, 16, K); ell(x + dir, y, 2, 12, hatch(3, 0));
      line(x, y - 14, x, y + 14, 1, K);
    } else if (c > 0) {
      ell(x, y, 19, 19, K); ell(x, y, 16, 16, sph(x, y, 17, 17, 1.0, -0.12));
      ell(x - 6, y - 7, 3, 4, W);
    } else {
      ell(x, y, 19, 19, K); ell(x, y, 16, 16, W); ell(x, y, 12, 12, tone((p, q) => 0.9 - (p - x + q - y) / 40));
      ring(x, y, 9, 9, 0, 1, W, 1);
    }
  }
  function paint(t) {
    const arms = [0, 1, 2].map(k => t * Math.PI / 12 + k * Math.PI * 2 / 3 + 0.35).sort((a, b) => Math.sin(a) - Math.sin(b));
    const draw = a => {
      const x = Math.round(78 + 48 * Math.cos(a)), y = Math.round(39 + 13 * Math.sin(a));
      line(78, 39, x, y, 7, K); line(78, 39, x, y, 3, W);
      cup(x, y, a);
    };
    for (const a of arms) if (Math.sin(a) < 0) draw(a);
    stamp(stand);
    for (const a of arms) if (Math.sin(a) >= 0) draw(a);
    ell(78, 39, 8, 7, K); ell(78, 39, 6, 5, W); ell(79, 40, 3, 3, tone(0.5)); px(76, 37, W);
    const n = -Math.PI / 2 + 0.85 * Math.sin(t * Math.PI / 24) + 0.14 * Math.sin(t * Math.PI / 4);
    line(78, 105, 78 + 18 * Math.cos(n), 105 + 18 * Math.sin(n), 3, K);
    line(78, 105, 78 - 7 * Math.cos(n), 105 - 7 * Math.sin(n), 2, K);
    ell(78, 105, 4, 4, K); px(78, 105, W);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return anemometer_cups_mono;
},
function(){
const network_rack_switch_mono = (() => {
  // 光るネットワークスイッチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;

  const K = C("#10101a"), W = C("#fffffb");
  const chassis = layer(() => {
    group(K, () => {
      poly([[14,55],[32,37],[145,37],[127,55]], W);
      poly([[127,55],[145,37],[145,83],[127,101]], tone(0.75));
      rect(14, 55, 114, 47, tone(0.5));
    }, 2);
    poly([[14,55],[32,37],[145,37],[127,55]], tone((x, y) => 0.08 + (x - 14) / 500));
    line(14, 55, 127, 55, 2, K); line(127, 55, 127, 101, 2, K); line(127, 55, 145, 37, 2, K);
    line(16, 57, 126, 57, 1, W); line(18, 53, 35, 38, 1, W);
    for (let x = 52; x < 116; x += 8) line(x, 42, x - 8, 50, 2, K);
    for (let y = 0; y < 5; y++) line(132, 62 + y * 7, 140, 54 + y * 7, 2, W);
    for (const x of [16, 118]) {
      rect(x, 58, 8, 41, W); rect(x + 6, 58, 2, 41, hatch(2, 0));
      for (const y of [63, 92]) { ell(x + 3, y, 2.5, 2.5, K); px(x + 3, y, W); }
    }
    for (let i = 0; i < 6; i++) for (const y of [65, 83]) {
      const x = 27 + i * 15;
      rect(x - 1, y - 1, 14, 13, K); rect(x, y, 12, 11, W); rect(x + 2, y + 2, 8, 8, K); rect(x + 4, y + 2, 4, 2, W);
      for (let k = 0; k < 4; k++) px(x + 3 + k * 2, y + 7, W);
    }
  }, 0);
  const plugs = [[1, [48,94],[37,135],[18,136], 0], [3, [78,94],[84,142],[55,139], 1], [5, [108,94],[100,130],[136,137], 2]];
  function paint(t) {
    stamp(chassis);
    const f = t / 3 | 0;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
      const x = 27 + i * 15, y = j ? 97 : 60;
      const a = f === 0 ? (i + j) % 3 !== 0 : hash(i * 5 + j, f) < 0.6;
      const b = f === 0 ? (i + j) % 3 === 0 : hash(i * 5 + j + 40, f) < 0.4;
      rect(x, y - 1, 12, 5, K);
      if (a) rect(x + 1, y, 4, 3, W); else px(x + 2, y + 1, W);
      if (b) rect(x + 7, y, 4, 3, hatch(2, 1)); else px(x + 9, y + 1, W);
    }
    for (const [i, a, b, e, style] of plugs) {
      const sway = Math.round(3 * Math.sin(t * Math.PI / 24 + i)), x = 27 + i * 15;
      const B = [b[0] + sway, b[1]], E = [e[0] + sway, e[1]];
      group(K, () => curve(a, B, E, 9, 9, style === 1 ? tone(0.65) : W), 2);
      if (style === 1) curve([a[0] - 2, a[1]], [B[0] - 2, B[1] - 2], [E[0], E[1] - 2], 1, 1, W);
      else for (let k = 1; k < 16; k++) {
        const p = bez(a, B, E, k / 16);
        if (style === 0) line(p[0] - 3, p[1] - 2, p[0] + 3, p[1] + 2, 1, K);
        else { px(p[0], p[1], K); px(p[0] + 1, p[1], K); px(p[0], p[1] + 1, K); }
      }
      rect(x - 2, 80, 16, 19, K); rect(x, 82, 12, 15, W); rect(x + 8, 82, 4, 15, tone(0.45));
      line(x + 3, 86, x + 3, 93, 2, K); rect(x + 2, 76, 8, 5, K);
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
return network_rack_switch_mono;
},
function(){
const storm_drain_basin_mono = (() => {
  // 雨水の集水ます　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;

  const K = C("#10101a"), W = C("#fffffb");
  const scene = layer(() => {
    group(K, () => {
      poly([[23,44],[133,44],[136,55],[20,55]], W);
      poly([[20,55],[136,55],[136,69],[20,69]], tone(0.3));
      poly([[20,69],[136,69],[145,106],[11,106]], tone(0.55));
      poly([[11,106],[145,106],[141,143],[15,143]], W);
    }, 2);
    line(20, 55, 136, 55, 2, K); line(20, 69, 136, 69, 2, K); line(11, 106, 145, 106, 3, K);
    for (const x of [48, 79, 110]) line(x, 45, x, 68, 1, K);
    for (let i = 0; i < 260; i++) {
      const x = 14 + (hash(i, 7) * 128 | 0), y = 71 + (hash(i, 9) * 33 | 0);
      if (T[y * S + x]) { px(x, y, i % 2 ? W : K); px(x + 1, y, i % 2 ? W : K); }
    }
    for (let y = 112; y < 142; y += 9) {
      line(15, y, 141, y, 1, K);
      for (let x = 20 + (y % 2) * 9; x < 140; x += 18) line(x, y, x, y + 9, 1, K);
    }
    for (let i = 0; i < 80; i++) px(16 + hash(i, 21) * 124, 108 + hash(i, 22) * 34, K);
    group(K, () => rect(29, 110, 99, 30, K), 2);
    group(K, () => poly([[41,72],[115,72],[127,100],[29,100]], tone(0.2)), 2);
    line(41, 73, 115, 73, 2, W);
    for (let i = 0; i < 7; i++) {
      const a = 45 + i * 10, b = 35 + i * 13;
      poly([[a,77],[a + 6,77],[b + 8,96],[b,96]], K);
      line(a + 7, 77, b + 10, 96, 1, W);
    }
    for (const [x, y] of [[36,96],[120,96],[46,75],[110,75]]) { ell(x, y, 2, 2, K); px(x, y, W); }
  }, 0);
  function raindrop(x, y) {
    group(K, () => { poly([[x, y - 6],[x + 4, y + 3],[x - 3, y + 3]], W); ell(x, y + 4, 4, 4, W); }, 2);
    rect(x + 1, y + 3, 2, 4, hatch(2, 1));
  }
  function paint(t) {
    stamp(scene);
    for (let x = 31; x < 127; x++) {
      const s = 127 + Math.round(2 * Math.sin(x * 0.2 + t * Math.PI / 6));
      rect(x, s, 1, 2, W);
      for (let y = s + 4; y < 139; y += 4) if ((x + y * 3 + t * (y % 8 ? 1 : -1) + 240) % 24 < 10) px(x, y, W);
    }
    for (const [x, o] of [[52, 0],[76, 3],[103, 5]]) {
      for (let y = 92; y < 127; y++) {
        const k = ((y - t * 2 + o) % 12 + 12) % 12;
        if (k < 8) { px(x, y, W); px(x + 1, y, W); if (k < 4) px(x + 3, y, W); }
      }
      const r = (t + o) % 6;
      for (const d of [-1, 1]) { rect(x + d * (5 + r * 2), 125 - r + (r > 3 ? (r - 3) * 2 : 0), 2, 2, W); }
    }
    [[30,0],[46,7],[62,3],[78,10],[94,5],[110,1],[126,8]].forEach(([x, o], i) => {
      const u = ((t + o) % 12) / 12, land = 78 + (i % 3) * 7;
      if (u < 0.82) raindrop(x, Math.round(20 + u / 0.82 * (land - 26)));
      else {
        const k = Math.round((u - 0.82) * 55);
        for (const d of [-1, 1]) { rect(x + d * (5 + k) - 2, land - k - 1, 5, 5, K); rect(x + d * (5 + k) - 1, land - k, 3, 3, W); }
        ring(x, land + 2, 6 + k, 3, 0, 1, W);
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
return storm_drain_basin_mono;
},
function(){
const lavender_windmill_mono = (() => {
  // ラベンダー畑と風車　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;

  const K = C("#10101a"), W = C("#fffffb");
  const inside = (x, y) => {
    const dx = Math.max(28 - x, x - 128, 0), dy = Math.max(28 - y, y - 128, 0);
    return dx * dx + dy * dy <= 256;
  };
  const scene = layer(() => {
    for (let y = 12; y <= 144; y++) for (let x = 12; x <= 144; x++) {
      if (!inside(x, y)) continue;
      let c = W;
      if (y < 46 && y % 4 === 0) c = K;
      else if (y < 66 && y % 6 === 0 && (x + y) % 3) c = K;
      px(x, y, c);
    }
    for (const [x, y, r] of [[30,38,11],[42,33,13],[24,41,9],[121,29,11],[131,32,8]]) group(K, () => ell(x, y, r, r * 0.55, W), 1);
    for (let x = 12; x <= 144; x++) {
      const h = Math.round(74 + 6 * Math.sin(x * 0.05 + 1));
      for (let y = h; y <= 92; y++) if (inside(x, y)) px(x, y, y < h + 2 ? K : bay(x, y) < 0.28 ? K : W);
    }
    for (let y = 89; y <= 144; y++) for (let x = 12; x <= 144; x++) {
      if (!inside(x, y)) continue;
      if (y < 91) { px(x, y, K); continue; }
      const k = (x - 78) / (y - 72) * 3.6, f = k - Math.floor(k);
      let c = W;
      if (f < 0.14) c = K;
      else if (f < 0.28) c = bay(x, y) < 0.5 ? K : W;
      else if (f < 0.75) c = hash(x >> 1, y >> 1) < 0.45 ? K : W;
      else c = bay(x, y) < 0.8 ? K : W;
      px(x, y, c);
    }
    group(K, () => poly([[70,52],[97,52],[104,101],[62,101]], W), 2);
    poly([[89,52],[97,52],[104,101],[91,101]], tone(0.45));
    for (let y = 59; y < 100; y += 7) for (let x = 66 + (y % 2) * 6; x < 98; x += 12) line(x, y, x + 5, y, 1, K);
    rect(77, 84, 13, 17, K); rect(79, 86, 9, 15, hatch(3, 0)); px(86, 93, W);
    rect(78, 66, 9, 10, K); rect(80, 68, 2, 3, W); rect(83, 68, 2, 3, W);
    group(K, () => poly([[65,54],[83,28],[103,54]], W), 2);
    for (let y = 34; y < 54; y += 4) line(83 - (y - 28) * 0.66, y, 83 + (y - 28) * 0.74, y, 1, K);
    poly([[83,28],[103,54],[88,54]], tone(0.55));
  }, K, 3);
  function paint(t) {
    stamp(scene);
    const a = t * Math.PI / 48 + 0.3;
    for (let k = 0; k < 4; k++) {
      const c = Math.cos(a + k * Math.PI / 2), s = Math.sin(a + k * Math.PI / 2);
      const p = (r, w) => [83 + c * r - s * w, 52 + s * r + c * w];
      group(K, () => poly([p(11, 1), p(39, 1), p(39, 14), p(11, 12)], W), 2);
      for (let r = 16; r < 39; r += 6) line(p(r, 2)[0], p(r, 2)[1], p(r, 13)[0], p(r, 13)[1], 1, K);
      line(p(12, 7)[0], p(12, 7)[1], p(38, 8)[0], p(38, 8)[1], 1, K);
      line(83, 52, 83 + c * 42, 52 + s * 42, 3, K);
    }
    ell(83, 52, 6, 6, K); ell(83, 52, 3, 3, W); px(83, 52, K);
    for (let i = 0; i < 12; i++) {
      const bx = 23 + i * 10 + (i % 2) * 2, by = 140 - (i % 3 === 0 ? 5 : 0), h = 24 + (i * 7) % 11;
      const sw = 4 * Math.sin(t * Math.PI / 12 + i * 0.55);
      curve([bx, by],[bx, by - h * 0.5],[bx + sw, by - h], 4, 4, K);
      curve([bx, by],[bx, by - h * 0.5],[bx + sw, by - h], 1, 1, W);
      for (let j = 0; j < 4; j++) {
        const x = Math.round(bx + sw * (1 - j * 0.16)), y = by - h + j * 4;
        for (const d of [-1, 1]) { ell(x + d * 2, y + (d > 0 ? 2 : 0), 3, 2.5, K); px(x + d * 2 - 1, y + (d > 0 ? 1 : -1), W); }
      }
      ell(Math.round(bx + sw), by - h - 3, 2, 3, K);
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
return lavender_windmill_mono;
},
function(){
const mossy_stepping_stones_mono = (() => {
  // 苔むす飛び石の浅瀬　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const sph = (cx, cy, rx, ry, k = 0.9, b = -0.2) => {
    const l = lit(cx, cy, rx, ry);
    return tone((x, y) => (1 - l(x, y)) * k + b);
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

  const K = C("#10101a"), W = C("#fffffb");
  const stones = [[113,52,23,14],[85,83,28,18],[46,111,25,16]];
  const pond = layer(() => {
    group(K, () => ell(78, 85, 66, 53, tone(0.14)), 2);
    for (let i = 0; i < 150; i++) {
      const a = hash(i, 3) * 6.283, r = 0.9 + hash(i, 4) * 0.08;
      rect(78 + 66 * r * Math.cos(a), 85 + 53 * r * Math.sin(a), 2, 2, K);
    }
    ell(78, 85, 60, 48, K);
    ell(78, 85, 58, 46, (x, y) => {
      const d = Math.hypot((x - 68) / 66, (y - 74) / 52);
      if (y % 5 === 0 && hash((x + y * 7) / 9 | 0, y) < 0.3 + d * 0.6) return K;
      return bay(x, y) < d * 0.55 - 0.12 ? K : W;
    });
  }, 0);
  const rocks = layer(() => {
    for (const [x, y, rx, ry] of stones) {
      ell(x + 3, y + 11, rx, ry, tone(0.75));
      group(K, () => {
        ell(x, y + 7, rx, ry, tone(0.8));
        ell(x, y, rx, ry, sph(x, y, rx, ry, 1.0, -0.18));
      }, 2);
      ring(x, y, rx, ry, 0, 1, K, 1);
      for (const [ox, oy, mx, my] of [[-0.3,-0.35,0.55,0.45],[0.45,0.1,0.28,0.35],[-0.5,0.2,0.22,0.22]]) {
        const cx = x + rx * ox, cy = y + ry * oy;
        for (let k = 0; k < 90; k++) {
          const a = hash(k, x) * 6.283, r = Math.sqrt(hash(k, y));
          const p = cx + rx * mx * r * Math.cos(a), q = cy + ry * my * r * Math.sin(a);
          rect(p, q, 2, 2, q - cy + (p - cx) * 0.3 > 0 ? K : (k % 3 ? K : W));
        }
        curve([cx - rx * mx, cy],[cx, cy - ry * my * 2.2],[cx + rx * mx, cy], 1, 1, K);
      }
      line(x + 4, y + ry * 0.4, x + rx * 0.5, y + ry * 0.55, 1, K);
      curve([x - rx * 0.7, y - ry * 0.45],[x - rx * 0.5, y - ry * 0.8],[x, y - ry * 0.85], 2, 1, W);
    }
  }, 0);
  function paint(t) {
    stamp(pond);
    const water = c => (a, b) => Math.pow((a - 78) / 57, 2) + Math.pow((b - 85) / 45, 2) < 1 ? c : 0;
    stones.forEach(([x, y, rx, ry], i) => {
      for (let k = 0; k < 2; k++) {
        const u = ((t + k * 24 + i * 9) % 48) / 48;
        ring(x, y + 8, rx + 3 + u * 18, ry + 2 + u * 11, 0, u < 0.5 ? 4 : 3, water(K));
        ring(x, y + 8, rx + 3 + u * 18, ry + 2 + u * 11, 0, 1, water(W));
      }
    });
    stamp(rocks);
    [[133,47,0],[106,92,16],[27,108,32]].forEach(([x, y, d]) => {
      const u = (t + d) % 48;
      if (u < 16) star(x, y, Math.round(9 * Math.sin(u / 16 * Math.PI)), W, K);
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
return mossy_stepping_stones_mono;
},
function(){
const leather_suspenders_mono = (() => {
  // 革のサスペンダー帯　12fps・36コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#10101a"), W = C("#fffffb");
  const leather = tone((x, y) => 0.72 + (hash(x >> 1, y >> 1) - 0.5) * 0.5);
  function strap(a, b, c) {
    curve(a, b, c, 20, 20, K);
    curve(a, b, c, 16, 16, leather);
    curve([a[0] - 6, a[1]], [b[0] - 6, b[1]], [c[0] - 6, c[1]], 2, 2, W);
    curve([a[0] + 5, a[1]], [b[0] + 5, b[1]], [c[0] + 5, c[1]], 2, 2, K);
    for (let u = 0.03; u < 1; u += 0.075) {
      for (const off of [-3, 2]) {
        const p = bez(a, b, c, u), q = bez(a, b, c, Math.min(1, u + 0.035));
        line(p[0] + off, p[1], q[0] + off, q[1], 1, W);
      }
    }
  }
  function buckle(x, y) {
    rect(x - 15, y - 11, 31, 23, K); rect(x - 13, y - 9, 27, 19, W);
    rect(x - 13, y + 5, 27, 5, hatch(2, 0)); rect(x + 9, y - 9, 5, 19, hatch(3, 1));
    rect(x - 8, y - 5, 17, 11, K); rect(x - 8, y - 1, 17, 4, leather);
    rect(x - 1, y - 7, 3, 14, W); line(x - 2, y - 6, x - 2, y + 6, 1, K); line(x + 2, y - 6, x + 2, y + 6, 1, K);
  }
  function clip(x, y) {
    group(K, () => { rect(x - 7, y - 7, 15, 7, W); rect(x - 10, y, 21, 11, W); poly([[x - 9, y + 11],[x + 10, y + 11],[x + 7, y + 21],[x - 6, y + 21]], W); }, 2);
    rect(x - 3, y - 4, 7, 3, K);
    line(x - 10, y + 10, x + 10, y + 10, 2, K);
    rect(x + 5, y + 1, 6, 9, hatch(2, 1));
    for (let k = -6; k <= 6; k += 3) line(x + k, y + 16, x + k, y + 20, 1, K);
    ell(x, y + 5, 3, 3, K); px(x, y + 4, W);
  }
  function paint(t) {
    const s = Math.sin(t * Math.PI / 18), j = [78, 78 + Math.round(5 * s)], b = Math.round(7 * s);
    strap([39, 30], [53 - b, 57], j);
    strap([117, 30], [103 + b, 57], j);
    strap(j, [78 + b, 103], [78, 121]);
    clip(39, 16); clip(117, 16);
    const p = bez([39, 30], [53 - b, 57], j, 0.36), q = bez([117, 30], [103 + b, 57], j, 0.36), r = bez(j, [78 + b, 103], [78, 121], 0.6);
    buckle(Math.round(p[0]), Math.round(p[1])); buckle(Math.round(q[0]), Math.round(q[1])); buckle(Math.round(r[0]), Math.round(r[1]));
    const y = j[1];
    group(K, () => poly([[78, y - 21],[101, y],[78, y + 22],[55, y]], leather), 3);
    for (const [a, c] of [[[78, y - 17],[96, y]],[[96, y],[78, y + 17]],[[78, y + 17],[60, y]],[[60, y],[78, y - 17]]]) {
      for (let k = 0.05; k < 1; k += 0.22) line(a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, a[0] + (c[0] - a[0]) * (k + 0.1), a[1] + (c[1] - a[1]) * (k + 0.1), 2, W);
    }
    ell(78, y, 7, 7, K); ell(78, y, 5, 5, W); ell(79, y + 1, 3, 3, hatch(2, 1)); px(76, y - 2, W);
    clip(78, 121);
    const spots = [[p[0] - 10, p[1] - 8], [q[0] + 10, q[1] - 8], [68, 123]];
    const k = t / 12 | 0, u = t % 12, n = Math.round(11 * Math.sin(u / 12 * Math.PI));
    if (n > 1) star(Math.round(spots[k][0]), Math.round(spots[k][1]), n, W, K);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 36);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return leather_suspenders_mono;
},
function(){
const yuzu_squash_mono = (() => {
  // ゆずスカッシュの杯　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;

  const K = C("#10101a"), W = C("#fffffb");
  const half = y => 39 - 9 * (y - 32) / 106;
  function slice(cx, cy, r) {
    ell(cx, cy, r + 2, r + 2, K); ell(cx, cy, r, r, tone(0.45)); ell(cx, cy, r - 3, r - 3, W);
    ell(cx, cy, r - 6, r - 6, tone(0.14));
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7 + 0.3;
      line(cx, cy, cx + (r - 4) * Math.cos(a), cy + (r - 4) * Math.sin(a), 2, W);
      line(cx + 5 * Math.cos(a + 0.45), cy + 5 * Math.sin(a + 0.45), cx + (r - 8) * Math.cos(a + 0.45), cy + (r - 8) * Math.sin(a + 0.45), 1, K);
    }
    ell(cx, cy, 2, 2, W); px(cx, cy, K);
  }
  const cup = layer(() => {
    group(K, () => { poly([[39,32],[118,32],[109,137],[48,137]], W); ell(78, 137, 30, 7, W); }, 2);
    ell(78, 138, 26, 5, tone(0.4)); ring(78, 136, 28, 6, 0, 1, K, 1);
    const liq = tone((x, y) => clamp((y - 80) / 230 + (x - 78) / 190 + 0.04, 0, 0.5));
    for (let y = 49; y <= 130; y++) span(Math.ceil(78 - half(y) + 5), Math.floor(78 + half(y) - 5), y, liq);
    ring(78, 49, 32, 6, 0, 1, K);
  }, 0);
  const gloss = layer(() => {
    ring(78, 32, 39, 9, 0, 1, K, -1);
    ring(78, 32, 39, 9, 0, 5, K, 1); ring(78, 32, 39, 9, 0, 2, W, 1);
    line(46, 46, 52, 120, 7, K); line(46, 46, 52, 120, 4, W);
    line(108, 90, 105, 124, 3, W); line(105, 90, 102, 124, 1, K);
  }, 0);
  function cubeAt(x, y, a) {
    const c = Math.cos(a) * 14, s = Math.sin(a) * 14;
    group(K, () => poly([[x + c, y + s],[x - s, y + c],[x - c, y - s],[x + s, y - c]], W), 2);
    line(x - c, y - s, x + c * 0.1, y + s * 0.1, 1, K); line(x + s, y - c, x + c * 0.1, y + s * 0.1, 1, K); line(x - s, y + c, x + c * 0.1, y + s * 0.1, 1, K);
    poly([[x + c * 0.8, y + s * 0.8],[x + c * 0.1, y + s * 0.1],[x - s * 0.8, y + c * 0.8]], tone(0.35));
  }
  function paint(t) {
    const b = Math.round(2.5 * Math.sin(t * Math.PI / 12));
    stamp(cup);
    group(K, () => line(84, 105, 108, 14, 8, W), 2);
    for (let i = 0; i < 8; i++) { const u = i / 8 + 0.04; line(84 + 24 * u, 105 - 91 * u, 84 + 24 * (u + 0.05), 105 - 91 * (u + 0.05), 8, K); }
    cubeAt(62, 66 + b, 0.35);
    cubeAt(95, 77 - b, 0.95);
    cubeAt(77, 92 + b, 0.1);
    slice(63, 112 + (b >> 1), 18);
    for (const [x, y, d] of [[89,55,0],[52,54,2],[94,105,1]]) {
      const o = Math.round(Math.sin(t * Math.PI / 12 + d * 2) * 4);
      curve([x - 7, y + o],[x, y + 10 + o],[x + 9, y + 2 + o], 7, 7, K);
      curve([x - 6, y + o],[x, y + 8 + o],[x + 8, y + 2 + o], 3, 3, tone(0.3));
    }
    for (let i = 0; i < 18; i++) {
      const u = ((t + i * 5.7) % 24) / 24, y = Math.round(128 - u * 74);
      const x = Math.round(54 + hash(i, 4) * 48 + 3 * Math.sin(u * 9 + i)), r = i % 3 === 0 ? 3 : 2;
      ell(x, y, r + 1, r + 1, K); ell(x, y, r, r, W); if (r > 2) px(x + 1, y + 1, K);
    }
    stamp(gloss);
    slice(119, 39, 19);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yuzu_squash_mono;
},
function(){
const pocket_water_pinball_mono = (() => {
  // 水中の輪投げポケット機　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;

  const K = C("#10101a"), W = C("#fffffb");
  const shell = layer(() => {
    group(K, () => poly([[43,12],[113,12],[128,27],[128,129],[113,144],[42,144],[28,129],[28,27]], tone(0.5)), 3);
    poly([[43,12],[113,12],[120,19],[42,19],[35,28],[35,129],[28,129],[28,27]], W);
    poly([[128,44],[128,129],[113,144],[42,144],[42,136],[112,136],[120,126],[120,44]], tone(0.85));
    group(K, () => poly([[45,21],[111,21],[119,30],[119,102],[111,111],[45,111],[37,102],[37,30]], tone((x, y) => clamp((y - 50) / 260, 0, 0.3))), 3);
    for (let y = 30; y < 108; y += 9) for (let x = 44 + (y % 2) * 7; x < 114; x += 22) if (y > 60) line(x, y, x + 6, y, 1, K);
    line(44, 32, 44, 68, 5, W); line(48, 34, 48, 68, 1, hatch(3, 0, 2)); ell(44, 78, 2, 3, K); curve([98,27],[112,28],[113,42], 3, 1, hatch(2, 1));
    group(K, () => rect(70, 104, 17, 7, W), 1);
    for (const x of [38, 102]) { rect(x, 122, 17, 7, K); rect(x + 2, 124, 13, 3, W); }
  }, 0);
  function hoop(x, y, kind) {
    const fill = kind === 0 ? W : kind === 1 ? tone(0.8) : kind === 2 ? hatch(3, 1) : tone(0.4);
    ring(x, y, 12, 6, 0, 8, K);
    ring(x, y, 12, 6, 0, 4, fill);
    ring(x, y, 12, 6, 0, 1, (a, b) => b < y - 2 && a < x ? W : 0);
  }
  function paint(t) {
    stamp(shell);
    for (const [x, y] of [[57, 60],[99, 72]]) {
      rect(x - 10, 101, 23, 9, K); rect(x - 8, 103, 19, 5, W); rect(x - 2, 105, 13, 3, hatch(2, 0));
      rect(x - 3, y, 8, 102 - y, K); rect(x - 1, y + 1, 4, 101 - y, W);
      ell(x + 0.5, y, 6, 6, K); ell(x + 0.5, y, 4, 4, W); px(x + 2, y + 2, K);
    }
    for (let i = 0; i < 13; i++) {
      const u = ((t + i * 3.7) % 24) / 24, y = Math.round(100 - u * 70);
      const x = Math.round(78 + Math.sin(i * 2.3 + u * 7) * (5 + u * 26));
      const r = i % 3 ? 2 : 4;
      ring(x, y, r, r, 0, 2, K); px(x - 1, y - 1, W);
    }
    hoop(99, 98, 2); hoop(99, 89, 3);
    [[57, 0, 52, 17], [78, 12, 60, -12], [76, 24, 38, 14], [70, 36, 64, -7]].forEach(([bx, d, h, sway], i) => {
      const u = ((t + d) % 48) / 48, k = Math.pow(Math.sin(u * Math.PI), 0.8);
      hoop(Math.round(bx + sway * Math.sin(u * Math.PI * 2)), Math.round(98 - h * k), [0, 1, 3, 0][i]);
    });
    const down = t < 8 ? 3 : 0;
    ell(78, 129, 18, 11, K); ell(78, 127, 15, 8, tone(0.7));
    ell(78, 123 + down, 15, 8, K); ell(78, 123 + down, 13, 6, W); ell(80, 125 + down, 9, 3, hatch(3, 1)); rect(69, 120 + down, 6, 2, W);
    if (t < 8) for (const s of [-1, 1]) for (const k of [0, 6]) { line(78 + 24 * s, 119 + k, 78 + 32 * s, 116 + k * 1.6, 4, K); line(78 + 24 * s, 119 + k, 78 + 32 * s, 116 + k * 1.6, 2, W); }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pocket_water_pinball_mono;
},
function(){
const weightlifting_snatch_mono = (() => {
  // 重量挙げのスナッチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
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
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#10101a"), W = C("#fffffb");
  const skinShade = (d) => tone((x, y) => d > 0 ? 0.24 : 0.06);
  function plates(x, y, d) {
    rect(x - 7, y - 24, 15, 49, K); rect(x - 5, y - 22, 11, 45, tone((a, b) => clamp(0.75 + (a - x) / 14, 0.4, 0.95)));
    rect(x - 4, y - 20, 2, 41, W); rect(x + 4, y - 20, 1, 41, K);
    const ix = x + 12 * d;
    rect(ix - 5, y - 17, 11, 35, K); rect(ix - 3, y - 15, 7, 31, tone(0.65)); rect(ix - 2, y - 13, 2, 27, W);
  }
  function paint(t) {
    const tt = (t + 28) % 48;
    const q = tt < 8 ? 0 : tt < 18 ? (tt - 8) / 10 : tt < 40 ? 1 : 1 - (tt - 40) / 8;
    const s = q * q * (3 - 2 * q);
    const barY = Math.round(118 - 83 * s), hipY = Math.round(110 - 11 * s), shY = Math.round(90 - 21 * s);
    const headY = shY - 17, shake = tt >= 18 && tt < 28 ? [0, 2, 0, -2][t % 4] : 0;
    for (const d of [-1, 1]) {
      const kx = 78 + Math.round((30 - 7 * s) * d), ky = Math.round(117 + 2 * s), fx = 78 + 26 * d;
      group(K, () => { line(78 + 9 * d, hipY, kx, ky, 15, skinShade(d)); line(kx, ky, fx, 134, 11, skinShade(d)); }, 2);
      ell(kx, ky, 3, 3, hatch(2, 1));
      line(fx, 126, fx, 134, 13, W); line(fx - 6, 129, fx + 6, 129, 2, K);
      rect(fx - 12, 135, 25, 9, K); line(fx - 8, 137, fx + 6, 137, 1, W); rect(fx - 12, 142, 25, 1, W);
      line(78 + 9 * d, hipY, 78 + 9 * d + (kx - 78 - 9 * d) * 0.5, (hipY + ky) / 2, 19, K);
      line(78 + 9 * d, hipY, 78 + 9 * d + (kx - 78 - 9 * d) * 0.45, (hipY + ky) / 2 - 1, 13, tone(0.82));
    }
    group(K, () => poly([[57, shY],[99, shY],[93, hipY + 7],[63, hipY + 7]], tone((x, y) => x > 86 ? 0.92 : 0.75)), 3);
    line(63, shY + 5, 67, hipY - 6, 1, W);
    rect(64, hipY - 5, 29, 7, K); rect(65, hipY - 4, 27, 1, W); rect(73, hipY - 5, 10, 7, W); rect(76, hipY - 3, 4, 3, K);
    poly([[68, shY - 1],[89, shY - 1],[78, shY + 12]], W);
    curve([68, shY],[72, shY + 8],[78, shY + 12], 2, 2, K); curve([88, shY],[84, shY + 8],[78, shY + 12], 2, 2, K);
    for (const d of [-1, 1]) {
      const sx = 78 + 20 * d, hx = 78 + 37 * d + shake;
      line(sx, shY + 3, hx, barY + 3, 14, K); line(sx, shY + 3, hx, barY + 3, 10, skinShade(d));
      line(sx + 3 * d, shY + 1, (sx + hx) / 2 + 3 * d, (shY + barY) / 2, 1, K);
      ell(sx, shY + 4, 7, 6, K); ell(sx, shY + 4, 5, 4, W);
    }
    ell(78, headY, 16, 16, K); ell(78, headY, 14, 14, W);
    ell(78, headY - 2, 15, 13, (x, y) => y < headY - 5 || (y < headY && Math.abs(x - 78) > 11) ? K : 0);
    curve([68, headY - 11],[74, headY - 15],[83, headY - 13], 1, 1, W);
    for (const d of [-1, 1]) { line(78 + 3 * d, headY - 2, 78 + 9 * d, headY - 4, 2, K); ell(78 + 5 * d, headY + 1, 2, 2, K); }
    px(78, headY + 4, K); px(79, headY + 5, K);
    if (tt >= 8 && tt < 40) { rect(71, headY + 7, 15, 6, K); rect(73, headY + 8, 11, 3, W); line(78, headY + 8, 78, headY + 10, 1, K); }
    else line(73, headY + 9, 83, headY + 9, 2, K);
    rect(18, barY - 3 + shake, 121, 7, K); rect(20, barY - 1 + shake, 117, 2, W);
    for (let x = 48; x < 64; x += 3) { px(x, barY + 1 + shake, W); px(156 - x, barY + 1 + shake, W); }
    plates(20, barY + shake, 1); plates(136, barY + shake, -1);
    for (const d of [-1, 1]) { const hx = 78 + 37 * d + shake; rect(hx - 6, barY - 6, 13, 13, K); rect(hx - 4, barY - 4, 9, 9, W); for (const k of [-1, 2]) line(hx + k, barY - 4, hx + k, barY + 4, 1, K); }
    if (tt >= 20 && tt < 40) {
      const r = Math.round(10 * Math.abs(Math.sin((tt - 20) * Math.PI / 10)));
      if (r > 1) star(40, barY + 40, r, W, K);
      if (10 - r > 1) star(119, barY + 56, 10 - r, W, K);
      group(K, () => { const y = headY - 4 + (tt % 6) * 2; poly([[101, y - 6],[105, y + 2],[98, y + 2]], W); ell(101, y + 3, 4, 3, W); }, 2);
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
return weightlifting_snatch_mono;
}
]);
