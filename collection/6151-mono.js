window.pixelBatch("6151-mono",[
function(){
const cloud_sheep_spirit_mono = (() => {
  // 雷雲を纏う綿羊精　12fps・48コマ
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
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;

  const K = C("#10101a"), W = C("#fffffb");
  const wool = [[87,80,30],[62,85,22],[113,87,22],[71,64,20],[101,62,20],[90,101,25],[65,104,18],[113,104,18],[125,74,11]];
  const body = layer(() => {
    for (const [x, y, r] of wool) group(K, () => ell(x, y, r, r, W), 2);
    for (const [x, y, r] of wool) ell(x - 1, y - 2, r - 3, r - 3, W);
    for (let y = 40; y < 130; y++) for (let x = 36; x < 140; x++) {
      if (T[y * S + x] !== W) continue;
      const v = (y - 84) / 40 + (x - 92) / 90;
      if (v > 0.28 && bay(x, y) < (v - 0.28) * 0.75) px(x, y, K);
    }
    for (const [x, y, r] of [[84,68,7],[108,80,7],[94,93,8],[72,96,6],[115,101,6],[101,56,6],[126,88,5],[82,112,6],[104,112,5]]) {
      ring(x, y, r, r * 0.7, 0, 2, K, 1);
      px(x - r, y - 1, K); px(x + r, y - 1, K);
    }
  }, K, 2);
  const head = layer(() => {
    group(K, () => { poly([[34,73],[14,76],[16,84],[22,90],[36,86]], W); }, 2);
    group(K, () => { poly([[64,73],[82,77],[80,85],[74,91],[60,86]], W); }, 2);
    poly([[32,77],[19,79],[22,86],[34,83]], tone(0.45));
    poly([[66,77],[77,80],[74,86],[62,83]], tone(0.45));
    group(K, () => ell(49, 87, 19, 21, W), 2);
    for (let y = 70; y < 109; y++) for (let x = 30; x < 69; x++) {
      const u = (x - 49) / 19, v = (y - 87) / 21;
      if (u * u + v * v < 0.96 && u * u + v * v > 0.62 && u + v > 0.35) px(x, y, bay(x, y) < 0.3 ? K : W);
    }
    for (const [x, y, r] of [[49,65,11],[38,70,8],[60,70,8]]) group(K, () => ell(x, y, r, r, W), 2);
    ring(47, 64, 5, 4, 0, 1, K, 1);
    for (const x of [40, 58]) { ell(x, 85, 3, 4, K); rect(x - 2, 82, 2, 2, W); px(x + 1, 87, W); line(x - 4, 78, x + 3, 79, 1, K); }
    for (const x of [33, 62]) for (let i = 0; i < 3; i++) line(x + i * 3, 95, x + i * 3 - 2, 97, 1, K);
    poly([[45,93],[54,93],[49.5,97]], K);
    line(49, 97, 49, 100, 1, K); curve([43,100],[46,103],[49,100], 1, 1, K); curve([49,100],[52,103],[55,100], 1, 1, K);
  }, 0);
  const bolt = (x, y) => {
    group(K, () => poly([[x+8,y],[x+22,y],[x+14,y+12],[x+21,y+12],[x+2,y+33],[x+7,y+19],[x,y+19]], W), 3);
    line(x + 13, y + 4, x + 7, y + 16, 1, K); line(x + 7, y + 16, x + 11, y + 16, 1, K);
  };
  function paint(t) {
    const h = Math.round(Math.abs(Math.sin(t * Math.PI / 24)) * 13), tuck = h > 4 ? 4 : 0;
    for (const x of [53, 72, 99, 115]) {
      rect(x - 2, 112 - h, 12, 23 - tuck, K);
      rect(x, 112 - h, 8, 16 - tuck, hatch(3, 1));
      rect(x + 1, 112 - h, 2, 16 - tuck, W);
      rect(x, 130 - h - tuck, 8, 1, W);
    }
    stamp(body, 0, -h);
    stamp(head, 0, -h);
    const a = t % 24;
    if (a < 9) bolt(115, 32 - h);
    if (a < 5 || (a >= 12 && a < 20)) bolt(20, 27 - h);
    if (a >= 7 && a < 15) bolt(77, 20 - h);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cloud_sheep_spirit_mono;
},
function(){
const baker_bread_peel_mono = (() => {
  // 焼き窯のパン職人　12fps・48コマ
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
  const man = layer(() => {
    group(K, () => { rect(34, 112, 14, 22, K); rect(55, 112, 14, 22, K); }, 1);
    line(38, 114, 37, 130, 1, W); line(59, 114, 59, 130, 1, W);
    group(K, () => { poly([[30,132],[49,132],[50,141],[28,141]], K); poly([[54,132],[71,132],[76,141],[54,141]], K); }, 1);
    line(32, 136, 40, 135, 2, W); line(58, 135, 66, 136, 2, W);
    group(K, () => poly([[35,73],[68,73],[77,114],[28,114]], W), 2);
    poly([[35,73],[43,73],[37,114],[28,114]], tone((x, y) => 0.18 + (y - 73) / 200));
    group(K, () => poly([[39,89],[66,89],[73,122],[34,122]], W), 2);
    poly([[39,89],[47,89],[44,122],[34,122]], tone(0.3));
    for (let x = 51; x < 70; x += 6) line(x, 100, x + 2, 120, 1, hatch(3, 0, 2));
    rect(40, 95, 29, 3, K); rect(42, 96, 25, 1, W);
    group(K, () => poly([[43,71],[64,71],[55,85]], tone(0.65)), 1);
    group(K, () => ell(51, 57, 18, 18, W), 2);
    ell(37, 53, 8, 11, K); for (let i = 0; i < 5; i++) line(33, 45 + i * 4, 41, 48 + i * 4, 1, W);
    rect(36, 39, 30, 7, K); line(38, 41, 62, 41, 1, W);
    group(K, () => ell(43, 59, 4, 5, W), 1); px(43, 59, K); px(43, 60, K); px(44, 61, K);
    ell(60, 55, 2.5, 3, K); px(59, 54, W); curve([55,50],[60,46],[65,49], 2, 2, K);
    group(K, () => ell(69, 58, 3, 2.5, W), 1);
    curve([54,63],[62,68],[72,62], 4, 2, K);
    curve([57,69],[62,73],[68,68], 1, 1, K);
    for (let i = 0; i < 4; i++) line(52 + i * 3, 62, 50 + i * 3, 65, 1, hatch(2, 1));
    group(K, () => { ell(40, 25, 14, 12, W); ell(56, 23, 16, 13, W); ell(68, 29, 11, 10, W); rect(34, 30, 34, 13, W); }, 2);
    rect(34, 38, 34, 6, K); rect(35, 39, 32, 3, W);
    ring(40, 26, 8, 7, 0, 1, K, 1); curve([54,14],[50,24],[53,37], 1, 1, K); curve([64,22],[62,28],[63,37], 1, 1, K);
    ell(38, 33, 5, 3, tone(0.3));
    for (const y of [79, 87]) { ell(62, y, 2, 2, K); ell(52, y, 2, 2, K); px(52, y - 1, W); px(62, y - 1, W); }
  });
  const bread = sph(114, 86, 24, 20, 1.15, -0.22);
  function paint(t) {
    const dx = Math.round(4 * Math.sin(t * Math.PI / 24));
    stamp(man);
    line(39, 82, 39 + dx, 104, 13, K); line(39, 82, 39 + dx, 104, 9, tone(0.2));
    line(34 + dx, 108, 96 + dx, 99, 9, K); line(34 + dx, 108, 96 + dx, 99, 5, W);
    line(36 + dx, 108, 90 + dx, 100, 1, K);
    group(K, () => { ell(114 + dx, 99, 27, 7, W); }, 2);
    ell(114 + dx, 101, 24, 4, hatch(3, 1));
    line(92 + dx, 98, 136 + dx, 98, 1, K);
    group(K, () => ell(114 + dx, 92, 21, 17, (x, y) => y <= 96 ? bread(x - dx, y) : 0), 2);
    for (const x of [101, 112, 123]) { line(x + dx, 86, x + 7 + dx, 79, 3, K); line(x + dx, 85, x + 6 + dx, 79, 1, W); }
    line(95 + dx, 96, 133 + dx, 96, 2, K);
    line(60, 80, 64, 95, 13, K); line(64, 95, 77 + dx, 101, 13, K); line(60, 80, 64, 95, 9, W); line(64, 95, 77 + dx, 101, 9, W);
    curve([61,86],[58,95],[68,101], 1, 1, K);
    for (const [x, y] of [[79,101],[41,106]]) {
      ell(x + dx, y, 7, 6, K); ell(x + dx, y, 5, 4, W);
      line(x + dx, y - 2, x + 4 + dx, y - 2, 1, K); line(x + dx, y + 1, x + 4 + dx, y + 1, 1, K);
    }
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 8) % 24) / 24, y = 68 - u * 30, len = 8 + 14 * Math.sin(u * Math.PI), x = 98 + i * 16 + dx;
      group(K, () => {
        for (let j = 0; j < len; j++) ell(Math.round(x + 4 * Math.sin(j * 0.36 + t * Math.PI / 12 + i)), Math.round(y - j), 1.3, 1, W);
      });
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
return baker_bread_peel_mono;
},
function(){
const pin_location_bounce_mono = (() => {
  // 跳ねる地図ピン印　12fps・36コマ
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
  const skinTone = (cx, cy) => tone((x, y) => {
    const u = (x - cx) / 36, v = (y - cy) / 40;
    return clamp(0.66 + u * 0.5 + v * 0.3, 0.22, 1);
  });
  function paint(t) {
    const u = ((t + 5) % 18) / 18, h = Math.sin(Math.PI * u) * 16, dy = -Math.round(h), sq = h < 6 ? 3 : 0;
    for (let k = 0; k < 2; k++) {
      const v = ((t + k * 18 + 8) % 36) / 36, rx = 27 + 33 * v, ry = rx * 0.27;
      const w = v < 0.35 ? 5 : v < 0.7 ? 4 : 2;
      ring(78, 126, rx, ry, 0, w, K);
      if (w > 3) ring(78, 126, rx, ry, 0, 1, W);
    }
    ell(78, 126, 25 - h * 0.7, 8 - h * 0.2, hatch(3, 1, 2));
    ell(78, 126, 13 - h * 0.5, 4 - h * 0.1, K);
    const cy = 58 + dy + sq, rx = 34 + sq, ry = 34 - sq;
    const shade = skinTone(78, cy);
    group(K, () => {
      poly([[78 - rx + 4, cy + 17],[78 + rx - 4, cy + 17],[81, 125 + dy],[76, 125 + dy]], shade);
      ell(78, cy, rx, ry, shade);
    }, 3);
    ring(78, cy, rx - 4, ry - 4, 0, 2, (x, y) => (x - 78) + (y - cy) < -14 ? W : 0, -1);
    ell(78, cy, 18, 18, K);
    ell(78, cy, 15, 15, W);
    ell(78, cy, 14, 14, (x, y) => (x - 78) + (y - cy) > 9 && bay(x, y) < 0.45 ? K : 0);
    curve([52, cy - 4],[55, cy - 23],[70, cy - 28], 5, 2, W);
    ell(52, cy + 6, 2, 3, W);
    line(78 + 9, cy + 36, 80, 112 + dy, 2, hatch(2, 1));
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 36);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pin_location_bounce_mono;
},
function(){
const quokka_smile_mono = (() => {
  // ほほえむクオッカ　12fps・48コマ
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
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const sph = (cx, cy, rx, ry, k = 0.9, b = -0.2) => {
    const l = lit(cx, cy, rx, ry);
    return tone((x, y) => (1 - l(x, y)) * k + b);
  };

  const K = C("#10101a"), W = C("#fffffb");
  const fur = (cx, cy, rx, ry, b = 0) => sph(cx, cy, rx, ry, 0.85, -0.04 + b);
  const tail = layer(() => {
    group(K, () => curve([96,120],[136,140],[134,98], 17, 9, tone(0.6)), 2);
    for (let i = 0; i < 9; i++) { const p = bez([96,120],[136,140],[134,98], i / 9 + 0.08); line(p[0], p[1], p[0] + 4, p[1] - 3, 1, W); }
  }, 0);
  const body = layer(() => {
    for (const [x, d] of [[55, -1],[101, 1]]) {
      group(K, () => ell(x, 134, 17, 7, tone(0.5)), 2);
      for (const k of [-9, -3, 3]) line(x + d * 9 + k * 0.6, 134, x + d * 11 + k * 0.6, 140, 2, K);
      curve([x - 10, 130],[x, 128],[x + 10, 130], 1, 1, W);
    }
    group(K, () => ell(78, 108, 31, 28, fur(78, 108, 34, 30)), 2);
    group(K, () => ell(78, 114, 19, 19, W), 1);
    ell(78, 119, 17, 13, (x, y) => y > 122 && bay(x, y) < 0.22 ? K : 0);
    for (const [x, y] of [[68,108],[84,104],[74,120],[86,116],[70,126]]) curve([x, y],[x + 2, y + 3],[x + 4, y], 1, 1, K);
  }, 0);
  const head = layer(() => {
    for (const x of [45, 111]) {
      group(K, () => ell(x, 32, 14, 14, tone(0.55)), 2);
      ell(x, 34, 8, 8, W); ell(x, 35, 7, 7, tone((a, b) => 0.3 + (b - 35) / 30));
    }
    group(K, () => ell(78, 62, 40, 33, fur(78, 62, 44, 36)), 2);
    group(K, () => { ell(78, 76, 26, 18, W); ell(78, 66, 13, 9, W); }, 1);
    ell(78, 80, 23, 13, (x, y) => (x - 78) * 0.6 + (y - 80) > 6 && bay(x, y) < 0.25 ? K : 0);
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (0.86 + i / 20), x = 78 + 36 * Math.cos(a), y = 62 + 29 * Math.sin(a);
      line(x, y, x + 3, y + 3, 1, i % 3 ? K : W);
    }
    for (const x of [34, 122]) for (let i = 0; i < 3; i++) line(x, 66 + i * 5, x + (x < 78 ? -4 : 4), 70 + i * 5, 2, K);
  });
  function paint(t) {
    const u = t % 24, hop = u < 12 ? Math.round(Math.sin(u / 12 * Math.PI) * 7) : 0, hy = -hop + (u >= 12 && u < 15 ? 2 : 0);
    stamp(tail, 0, -hop);
    stamp(body, 0, -hop);
    stamp(head, 0, hy);
    for (const x of [61, 95]) {
      if (t >= 38 && t < 42) { curve([x - 7, 60 + hy],[x, 52 + hy],[x + 7, 60 + hy], 3, 3, K); }
      else { ell(x, 57 + hy, 6, 8, K); ring(x, 57 + hy, 7, 9, 0, 1, W); ell(x - 2, 54 + hy, 2, 3, W); px(x + 2, 61 + hy, W); }
    }
    poly([[71,66 + hy],[86,66 + hy],[81,72 + hy],[76,72 + hy]], K); rect(74, 67 + hy, 4, 1, W);
    line(78, 72 + hy, 78, 76 + hy, 2, K);
    ell(78, 77 + hy, 13, 11, (x, y) => y >= 77 + hy ? K : 0);
    ell(78, 84 + hy, 7, 3, W); ell(78, 85 + hy, 6, 2, tone(0.4)); line(78, 82 + hy, 78, 86 + hy, 1, K);
    curve([60,73 + hy],[63,78 + hy],[66,77 + hy], 2, 2, K); curve([96,73 + hy],[93,78 + hy],[90,77 + hy], 2, 2, K);
    for (const x of [45, 104]) for (let i = 0; i < 3; i++) line(x + i * 4 + 3, 70 + hy, x + i * 4, 75 + hy, 1, K);
    for (const d of [-1, 1]) {
      const x = 78 + d * 12, y = 106 - hop;
      ell(x, y, 10, 11, K); ell(x, y, 8, 9, tone(0.4));
      for (const k of [-4, 0, 4]) line(x + k, y + 3, x + k, y + 9, 1, K);
      curve([x - 6, y - 4],[x, y - 9],[x + 6, y - 4], 1, 1, W);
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
return quokka_smile_mono;
},
function(){
const baked_apple_cinnamon_mono = (() => {
  // 焼き林檎のバニラ添え　12fps・48コマ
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
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;
  const sph = (cx, cy, rx, ry, k = 0.9, b = -0.2) => {
    const l = lit(cx, cy, rx, ry);
    return tone((x, y) => (1 - l(x, y)) * k + b);
  };

  const K = C("#10101a"), W = C("#fffffb");
  const base = layer(() => {
    group(K, () => ell(78, 127, 60, 17, W), 2);
    ring(78, 124, 52, 13, 0, 1, K);
    ell(78, 129, 46, 12, tone((x, y) => y > 130 ? 0.4 : 0.14));
    ring(78, 127, 59, 16, 0, 2, hatch(2, 1), 1);
    group(K, () => { ell(40, 131, 8, 3, tone(0.5)); ell(113, 135, 10, 3, tone(0.5)); }, 1);
    px(37, 130, W); px(38, 130, W); px(110, 134, W); px(111, 134, W);
  }, 0);
  const apple = layer(() => {
    const s = sph(72, 90, 52, 42, 1.0, 0.12);
    group(K, () => { ell(60, 95, 29, 35, s); ell(96, 95, 29, 35, s); ell(78, 98, 36, 34, s); }, 3);
    curve([54,72],[42,96],[58,126], 1, 1, K); curve([104,73],[116,98],[99,126], 1, 1, K);
    for (let i = 0; i < 60; i++) {
      const x = 36 + (hash(i, 1) * 86 | 0), y = 82 + (hash(i, 2) * 40 | 0);
      if (T[y * S + x]) { rect(x, y, 2, 1, hash(i, 3) < 0.5 ? W : K); }
    }
    group(K, () => ell(78, 66, 33, 9, tone(0.55)), 2);
    ell(78, 66, 25, 5, K);
    curve([39,97],[38,75],[56,70], 6, 2, W); ell(40, 106, 3, 4, W); curve([110,112],[118,102],[119,90], 2, 1, W);
  }, 0);
  const stick = layer(() => {
    group(K, () => line(85, 62, 119, 26, 14, W), 2);
    line(89, 61, 122, 29, 3, hatch(3, -1, 2)); line(87, 58, 116, 27, 1, K); line(90, 63, 119, 34, 1, K);
    group(K, () => ell(119, 26, 7, 7, W), 2);
    ring(119, 26, 4, 4, 0, 1, K); ring(118, 27, 2, 2, 0, 1, K);
  }, 0);
  function paint(t) {
    const drip = Math.round(4 + 4 * Math.sin(t * Math.PI / 24));
    stamp(base);
    stamp(apple);
    stamp(stick);
    group(K, () => {
      ell(76, 64, 27, 7, W);
      ell(73, 51, 21, 18, sph(73, 51, 25, 22, 0.6, -0.16));
      rect(52, 62, 10, 15 + drip, W); ell(56.5, 77 + drip, 5, 5, W);
      rect(87, 64, 8, 9 + (8 - drip), W); ell(90.5, 73 + (8 - drip), 4, 5, W);
    }, 2);
    curve([56,52],[72,41],[90,52], 1, 1, K); curve([61,61],[78,52],[93,60], 1, 1, K); curve([63,45],[70,38],[79,37], 2, 1, K);
    line(54, 65, 54, 74 + drip, 1, hatch(2, 1)); line(89, 66, 89, 70 + (8 - drip), 1, hatch(2, 1));
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24 + 12) % 48) / 48, y = 54 - u * 20, len = 9 + 15 * Math.sin(u * Math.PI), x = i ? 43 : 26;
      group(K, () => {
        for (let j = 0; j < len; j++) ell(Math.round(x + 5 * Math.sin(j * 0.28 - t * Math.PI / 12 + i * 2)), Math.round(y - j + i * 5), 1.4, 1, W);
      });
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
return baked_apple_cinnamon_mono;
},
function(){
const braided_beard_mono = (() => {
  // 三つ編みひげ　12fps・48コマ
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
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;

  const K = C("#10101a"), W = C("#fffffb");
  const face = layer(() => {
    group(K, () => ell(78, 45, 42, 30, W), 2);
    ell(78, 45, 40, 28, (x, y) => Math.abs(x - 78) > 25 && bay(x, y) < (Math.abs(x - 78) - 25) / 30 ? K : 0);
    for (const x of [51, 105]) for (let i = 0; i < 4; i++) line(x - 6 + i * 4, 38, x - 8 + i * 4, 44, 1, K);
    group(K, () => { ell(78, 33, 13, 13, W); ell(66, 39, 6, 6, W); ell(90, 39, 6, 6, W); }, 1);
    curve([72,23],[69,34],[72,38], 1, 1, K); ell(70, 42, 2.5, 1.5, K); ell(86, 42, 2.5, 1.5, K);
    curve([81,25],[88,33],[85,39], 4, 2, hatch(2, 1));
  });
  const mass = layer(() => {
    group(K, () => poly([[32,44],[124,44],[124,66],[110,90],[95,83],[78,97],[61,83],[46,90],[32,66]], W), 2);
    for (let i = 0; i < 24; i++) {
      const x = 36 + i * 3.6;
      curve([x, 52],[x + (78 - x) * 0.1 - 5, 70],[x + (78 - x) * 0.28, 86 + (i % 3) * 3], 1, 1, K);
    }
    for (let y = 66; y < 96; y++) for (let x = 34; x < 122; x++) {
      if (T[y * S + x] === W && bay(x, y) < (y - 70) / 60) px(x, y, K);
    }
  }, 0);
  const stache = layer(() => {
    group(K, () => {
      curve([76,49],[50,37],[23,66], 18, 4, W);
      curve([80,49],[106,37],[133,66], 18, 4, W);
    }, 3);
    for (const d of [-1, 1]) {
      curve([78 + 4 * d,45],[78 + 28 * d,37],[78 + 54 * d,64], 1, 1, K);
      curve([78 + 3 * d,50],[78 + 26 * d,44],[78 + 50 * d,65], 1, 1, K);
      curve([78 + 5 * d,55],[78 + 22 * d,51],[78 + 40 * d,62], 2, 1, hatch(2, 1));
    }
    line(78, 43, 78, 55, 2, K);
  }, 0);
  function braid(x, y, n, lean, sway) {
    const off = i => Math.round(lean * i + sway * (i / n) * (i / n));
    const ex = x + off(n), ey = y + n * 9;
    const tip = [[ex - 7, ey + 4],[ex + 8, ey + 4],[ex + 13 + sway, ey + 22],[ex + 5 + sway, ey + 17],[ex + sway, ey + 24],[ex - 5 + sway, ey + 17],[ex - 12 + sway, ey + 22]];
    group(K, () => poly(tip, W), 2);
    for (const k of [-7, -3, 1, 5]) line(ex + k * 0.6, ey + 7, ex + k + sway, ey + 19, 1, K);
    for (let i = n - 1; i >= 0; i--) {
      const s = i % 2 ? 1 : -1, cx = x + off(i) + s * 2, cy = y + i * 9 + 3;
      ell(cx, cy, 11, 8, K); ell(cx, cy, 9, 6, W);
      line(cx - s * 7, cy + 3, cx + s * 7, cy - 3, 1, K);
      line(cx - s * 5, cy + 5, cx + s * 6, cy, 1, K);
      ell(cx - s * 4, cy + 2, 4, 3, hatch(2, s));
    }
    ell(ex - 8, ey + 2, 3, 6, K); ell(ex + 9, ey + 2, 3, 6, K);
    rect(ex - 9, ey - 4, 20, 12, K); rect(ex - 8, ey - 2, 18, 8, W);
    rect(ex - 8, ey + 2, 18, 4, hatch(2, 0)); rect(ex + 4, ey - 2, 4, 8, hatch(2, 1)); rect(ex - 5, ey - 1, 3, 2, W);
  }
  function paint(t) {
    const s = Math.round(8 * Math.sin(t * Math.PI / 24)), s2 = Math.round(6 * Math.sin(t * Math.PI / 24 - 0.9));
    stamp(face);
    braid(48, 79, 3, -1.8, s2);
    braid(108, 79, 3, 1.8, s2);
    stamp(mass);
    braid(78, 85, 4, 0, s);
    ell(78, 57, 10, 3, K); line(74, 57, 82, 57, 1, W);
    stamp(stache);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return braided_beard_mono;
},
function(){
const cold_compress_pack_mono = (() => {
  // 保冷ジェルパック　12fps・48コマ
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
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;

  const K = C("#10101a"), W = C("#fffffb");
  const pack = layer(() => {
    const shape = [[30,46],[126,46],[134,54],[134,137],[126,144],[30,144],[22,137],[22,54]];
    group(K, () => poly(shape, W), 3);
    for (let x = 32; x < 126; x += 6) { line(x, 49, x, 56, 2, K); line(x, 134, x, 141, 2, K); }
    group(K, () => poly([[36,59],[120,59],[126,65],[126,124],[120,130],[36,130],[30,124],[30,65]], tone((x, y) => 0.3 + (x - 30) / 420 + (y - 59) / 300)), 2);
    line(26, 60, 26, 128, 1, hatch(4, 0, 3));
    line(34, 133, 122, 133, 1, hatch(3, 1));
  }, 0);
  const flakes = [[42,70,0],[108,115,16],[104,73,30],[48,116,40]];
  function paint(t) {
    stamp(pack);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
      const x = 40 + i * 16 + (j % 2 ? 5 : -2), y = 68 + j * 17 + Math.round(2 * Math.sin(t * Math.PI / 12 + i * 1.7 + j));
      if (x > 118) continue;
      ell(x, y, 7.5, 7.5, K); ell(x, y, 6, 6, W);
      ell(x, y, 5, 5, (a, b) => (a - x) + (b - y) > 3 && bay(a, b) < 0.7 ? K : 0);
      rect(x - 3, y - 2, 2, 2, K); px(x - 2, y - 1, W);
    }
    const c = 90 + (t % 48) * 7;
    for (let y = 61; y < 129; y++) for (let k = 0; k < 9; k++) {
      const x = c - y + k;
      if (x > 32 && x < 124 && k !== 6) px(x, y, W);
    }
    for (const [x, y, d] of flakes) {
      const u = (t + d) % 24, r = u < 12 ? Math.round(9 * Math.sin(u / 12 * Math.PI)) : 2;
      group(K, () => {
        for (let k = 0; k < 6; k++) {
          const a = k * Math.PI / 3 + Math.PI / 2;
          line(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 2, W);
        }
      }, 2);
    }
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48, x = 40 + i * 24 + Math.round(6 * Math.sin(u * 6.28 + i)), y = 36 - u * 18, r = 10 * (1 - u) + 3;
      group(K, () => { ell(x, y, r, r * 0.75, W); ell(x + r, y + 2, r * 0.7, r * 0.55, W); ell(x - r * 0.9, y + 2, r * 0.6, r * 0.45, W); }, 2);
      curve([x - r * 0.6, y + 2],[x, y - r * 0.5],[x + r * 0.6, y], 1, 1, K);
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
return cold_compress_pack_mono;
},
function(){
const electric_ice_crusher_mono = (() => {
  // 電動クラッシュ氷機　12fps・48コマ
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
  const base = layer(() => {
    group(K, () => rect(24, 130, 108, 14, W), 2);
    rect(24, 137, 108, 7, tone(0.5)); rect(24, 136, 108, 1, K); rect(28, 132, 30, 2, hatch(2, 0));
    group(K, () => rect(106, 82, 24, 48, W), 2);
    rect(118, 82, 12, 48, tone(0.45)); rect(126, 82, 4, 48, hatch(3, 1, 2)); line(110, 86, 110, 126, 1, K);
  }, 0);
  const head = layer(() => {
    group(K, () => poly([[36,26],[100,26],[92,52],[44,52]], W), 2);
    poly([[84,26],[100,26],[92,52],[80,52]], hatch(3, 1));
    line(41, 30, 48, 50, 2, hatch(2, 0));
    group(K, () => rect(32, 21, 72, 7, W), 2); rect(34, 25, 68, 3, tone(0.3));
    group(K, () => poly([[34,52],[116,52],[132,64],[132,86],[26,86],[26,58]], W), 3);
    poly([[26,75],[132,75],[132,86],[26,86]], tone(0.55));
    poly([[116,52],[132,64],[132,75],[116,75]], tone((x, y) => 0.25 + (x - 116) / 40));
    line(26, 74, 132, 74, 2, K);
    rect(36, 56, 40, 3, K); rect(37, 57, 30, 1, W);
    group(K, () => rect(51, 87, 28, 7, K), 1);
    ell(66, 69, 17, 17, K); ell(66, 69, 14, 14, W); ell(66, 69, 12, 12, K);
    ell(106, 68, 10, 10, K); ell(106, 68, 8, 8, W); ell(106, 68, 6, 6, tone(0.7)); ell(103, 65, 2, 2, W);
    for (let x = 34; x < 46; x += 4) line(x, 63, x, 71, 2, K);
  }, 0);
  function cubeAt(x, y) {
    group(K, () => {
      poly([[x, y + 4],[x + 5, y],[x + 17, y],[x + 17, y + 12],[x + 12, y + 17],[x, y + 17]], W);
    }, 2);
    line(x, y + 4, x + 12, y + 4, 1, K); line(x + 12, y + 4, x + 17, y, 1, K); line(x + 12, y + 4, x + 12, y + 17, 1, K);
    poly([[x + 13, y + 5],[x + 17, y + 2],[x + 17, y + 12],[x + 13, y + 16]], tone(0.45));
    line(x + 3, y + 8, x + 6, y + 13, 1, K);
  }
  function paint(t) {
    const sh = [0, 2, 0, -2][t % 4], c = t % 24, h = 6 + Math.floor((t % 48) / 48 * 20);
    stamp(base);
    stamp(head, sh, 0);
    cubeAt(44 + sh, 34); cubeAt(72 + sh, 32);
    if (c < 12) cubeAt(58 + sh, 9 + c * 2);
    rect(33 + sh, 22, 70, 3, W); line(33 + sh, 27, 103 + sh, 27, 2, K);
    const a = t * Math.PI / 8;
    for (let k = 0; k < 4; k++) {
      const q = a + k * Math.PI / 2;
      poly([[66 + sh, 69],[66 + sh + 11 * Math.cos(q), 69 + 11 * Math.sin(q)],[66 + sh + 8 * Math.cos(q + 0.8), 69 + 8 * Math.sin(q + 0.8)]], W);
    }
    ell(66 + sh, 69, 3, 3, K); px(66 + sh, 69, W);
    for (let x = 39; x <= 93; x++) {
      const hh = Math.round(h * (1 - Math.pow((x - 66) / 30, 2)) + hash(x >> 2, 3) * 4);
      for (let y = 130 - hh; y < 130; y++) {
        const v = hash((x + (y >> 1)) >> 2, y >> 2);
        px(x, y, v < 0.22 ? (bay(x, y) < 0.5 ? K : W) : (x + y) % 4 === 0 && v > 0.75 ? K : W);
      }
      rect(x, 130 - hh - 2, 1, 2, K);
    }
    for (let i = 0; i < 8; i++) {
      const u = ((t * 2 + i * 4) % 16) / 16, x = 56 + (i * 7) % 20, y = Math.round(95 + u * (30 - h));
      rect(x - 1, y - 1, 6, 6, K); rect(x, y, 4, 4, W); px(x + 2, y + 2, K);
    }
    rect(31, 98, 7, 32, K); rect(33, 100, 3, 30, W); rect(96, 98, 7, 32, K); rect(98, 100, 3, 30, W);
    rect(29, 94, 11, 5, K); rect(31, 96, 7, 1, W); rect(94, 94, 11, 5, K); rect(96, 96, 7, 1, W);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return electric_ice_crusher_mono;
},
function(){
const table_curling_mono = (() => {
  // 卓上ミニカーリング　12fps・60コマ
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
  const lane = layer(() => {
    group(K, () => {
      poly([[9,99],[45,132],[45,141],[9,108]], tone(0.75));
      poly([[45,132],[143,44],[143,53],[45,141]], tone(0.55));
      poly([[9,99],[108,9],[143,44],[45,132]], W);
    }, 2);
    line(9, 99, 45, 132, 2, K); line(45, 132, 143, 44, 2, K);
    for (let k = 1; k < 9; k++) {
      const x = 9 + 36 * k / 9, y = 99 + 33 * k / 9;
      curve([x + 3, y - 3],[x + 48 + (k % 2) * 7, y - 47],[x + 96, y - 87], 1, 1, k % 3 ? hatch(7, -1, 5) : K);
    }
    for (const [x, y, r] of [[52,94,4],[78,60,3],[36,108,3]]) { ring(x, y, r, r * 0.6, -0.75, 1, K); ring(x, y, r + 3, r * 0.6 + 2, -0.75, 1, hatch(3, 1, 2)); }
    line(13, 100, 108, 14, 2, hatch(5, 1, 2));
    group(K, () => ell(105, 44, 24, 21, W), 1);
    ell(105, 44, 22, 19, tone(0.75)); ell(105, 44, 16, 14, W); ring(105, 44, 17, 15, 0, 1, K);
    ell(105, 44, 9, 8, tone(0.75)); ell(105, 44, 3, 3, W); px(105, 44, K);
  }, 0);
  const rock = (x, y) => sph(x, y - 3, 20, 14, 1.2, 0.1);
  function paint(t) {
    const tt = (t + 36) % 60;
    const e = tt < 30 ? 1 - Math.pow(1 - tt / 30, 3) : tt < 50 ? 1 : 1 - (tt - 50) / 10;
    const x = Math.round(38 + 67 * e), y = Math.round(106 - 62 * e);
    stamp(lane);
    if (tt > 1 && tt < 20) for (let i = 0; i < 4; i++) {
      line(x - 24 - i * 2, y + 4 + i * 7, x - 10 - i * 2, y - 8 + i * 7, 4, W);
      line(x - 24 - i * 2, y + 4 + i * 7, x - 10 - i * 2, y - 8 + i * 7, 2, K);
    }
    group(K, () => { ell(x, y + 5, 16, 11, tone(0.8)); ell(x, y - 2, 16, 11, rock(x, y)); }, 3);
    ring(x, y - 2, 16, 11, 0, 1, K, 1);
    ring(x, y - 2, 13, 8, 0, 1, W, -1);
    group(K, () => { curve([x - 8, y - 4],[x - 3, y - 19],[x + 9, y - 10], 6, 6, W); ell(x - 8, y - 4, 3, 2, W); ell(x + 9, y - 9, 3, 2, W); }, 2);
    curve([x - 6, y - 9],[x - 1, y - 16],[x + 5, y - 13], 1, 1, K);
    if (tt >= 30 && tt < 46) {
      const r = Math.round(13 * Math.sin((tt - 30) / 16 * Math.PI));
      if (r > 1) { star(x + 21, y - 20, r, W, K); ring(x + 21, y - 20, 2, 2, 0, 1, K); star(x - 26, y + 10, r - 5, W, K); }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 60);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return table_curling_mono;
},
function(){
const clip_dispenser_mono = (() => {
  // 磁石のクリップ入れ　12fps・48コマ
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
  const clipShape = [[-2,1],[4,1],[6,-1],[4,-3],[-5,-3],[-7,0],[-5,3],[5,3]];
  function clip(cx, cy, a, dark) {
    const cs = Math.cos(a) * 2.2, sn = Math.sin(a) * 2.2;
    const p = clipShape.map(([u, v]) => [Math.round(cx + u * cs - v * sn), Math.round(cy + u * sn + v * cs)]);
    for (let i = 1; i < p.length; i++) line(p[i-1][0], p[i-1][1], p[i][0], p[i][1], 6, K);
    for (let i = 1; i < p.length; i++) line(p[i-1][0], p[i-1][1], p[i][0], p[i][1], 2, dark ? hatch(2, 1) : W);
  }
  const jar = layer(() => {
    group(K, () => { ell(78, 130, 42, 13, K); rect(36, 121, 85, 10, K); }, 2);
    ell(78, 121, 42, 12, tone(0.55)); ell(78, 119, 33, 8, W); ell(78, 119, 30, 6, hatch(3, 0));
    curve([40,128],[55,140],[80,141], 2, 2, W);
    group(K, () => ell(78, 90, 45, 39, (x, y) => {
      if (y > 119) return 0;
      const d = Math.hypot((x - 78) / 45.4, (y - 90) / 39.4);
      return d > 0.93 ? K : d > 0.7 ? (bay(x, y) < (d - 0.7) * 1.9 ? K : W) : W;
    }), 2);
    clip(61, 110, 0.3, true); clip(92, 112, -0.45, false); clip(77, 101, 1.9, true);
    curve([44,95],[41,68],[64,57], 5, 2, W); curve([42,94],[39,67],[63,54], 1, 1, K); curve([46,99],[45,74],[66,61], 1, 1, K);
    ell(47, 104, 2, 4, W); curve([106,108],[115,98],[115,84], 1, 1, K);
    group(K, () => { ell(78, 56, 24, 8, tone(0.6)); rect(54, 48, 49, 8, tone(0.6)); }, 2);
    ell(78, 48, 24, 7, W); ring(78, 48, 18, 4, 0, 1, K); line(58, 55, 58, 60, 2, W);
  }, 0);
  const list = [[55,40,-0.7],[75,27,1.35],[101,30,0.5],[107,47,-0.9],[61,32,0.45],[89,41,-1.45],[80,47,0.1]];
  function paint(t) {
    stamp(jar);
    list.forEach(([x, y, a], i) => {
      const s = Math.sin(t * Math.PI / 8 + i * 1.9) * Math.max(0.25, Math.sin(t * Math.PI / 48 + 0.6));
      clip(x + Math.round(2.4 * s), y, a + 0.28 * s, i % 3 === 1);
    });
    const r = Math.round(8 * Math.max(0, Math.sin(t * Math.PI / 12)));
    if (r > 1) star(127, 25, r, W, K);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clip_dispenser_mono;
}
]);
