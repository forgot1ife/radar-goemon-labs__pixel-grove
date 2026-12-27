window.pixelBatch("6151-iso",[
function(){
const cloud_sheep_spirit_iso = (() => {
  // 雷雲を纏う綿羊精　12fps・48コマ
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
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };

  const K = C("#2f2148"), W = pal("959cc8 bcc6ec dce5fc f4f7ff ffffff"), skin = pal("c4867a eeb6a2 ffd9c6"), pink = C("#ff7f9a");
  const leg = pal("3c2648 62426e 8a6a96"), yel = pal("c4720c ffd830 fff8b0");
  const P = (x, y, z) => [39 + x - y, 53 + (x + y) / 2 - z];
  const puffs = [[-6,-12,21,10],[6,-11,19,10],[-7,-2,22,10],[2,-6,28,10],[8,-1,19,10],[-3,6,24,10],[6,8,17,9],[-8,8,16,8]];
  const body = layer(() => {
    for (const [x, y, z, r] of puffs) {
      const [cx, cy] = P(x, y, z);
      group(W[0], () => ell(cx, cy, r, r, ramp([W[0], W[1], W[2], W[3], W[4]], lit(cx - 1, cy - 2, r + 3, r + 3))));
      ring(cx + 1, cy + 1, 3, 2, 0, 1, W[1], 1);
    }
  }, K);
  const head = layer(() => {
    const [hx, hy] = P(0, 16, 20);
    group(K, () => curve([hx + 6, hy - 3],[hx + 13, hy - 4],[hx + 13, hy + 2], 5, 3, skin[1]));
    group(K, () => curve([hx - 6, hy - 1],[hx - 12, hy],[hx - 12, hy + 6], 5, 3, skin[1]));
    group(K, () => ell(hx, hy, 8, 9, ramp(skin, lit(hx - 2, hy - 3, 11, 12))));
    group(W[1], () => { ell(hx + 2, hy - 8, 6, 4, W[3]); ell(hx - 3, hy - 7, 4, 3, W[4]); ell(hx + 6, hy - 6, 3, 3, W[2]); });
    rect(hx - 5, hy - 1, 2, 3, K); px(hx - 5, hy - 1, W[4]);
    rect(hx + 1, hy + 1, 2, 3, K); px(hx + 1, hy + 1, W[4]);
    rect(hx - 8, hy + 3, 2, 1, pink); rect(hx + 3, hy + 5, 3, 1, pink);
    rect(hx - 4, hy + 4, 3, 1, skin[0]); px(hx - 4, hy + 6, K); px(hx - 3, hy + 5, K); px(hx - 2, hy + 6, K);
  }, 0);
  function bolt(x, y) {
    group(yel[0], () => { poly([[x+3,y],[x+9,y],[x+6,y+5],[x+9,y+5],[x+1,y+14],[x+3,y+8],[x,y+8]], yel[1]); line(x + 4, y + 1, x + 2, y + 7, 1, yel[2]); });
  }
  function paint(t) {
    const h = Math.round(Math.abs(Math.sin(t * Math.PI / 24)) * 7), tuck = h > 2 ? 2 : 0;
    for (const [x, y] of [[-6,-11],[7,-11],[-6,8],[6,8]]) {
      const [cx, cy] = P(x, y, 0);
      group(K, () => { rect(cx - 2, cy - 11 - h, 2, 11 - tuck, leg[1]); rect(cx, cy - 10 - h, 2, 11 - tuck, leg[0]); rect(cx - 2, cy - 2 - h - tuck, 4, 2, leg[0]); px(cx - 2, cy - 2 - h - tuck, leg[2]); });
    }
    stamp(body, 0, -h);
    stamp(head, 0, -h);
    const a = t % 24;
    if (a < 9) bolt(62, 18 - h);
    if (a < 5 || (a >= 12 && a < 20)) bolt(8, 17 - h);
    if (a >= 7 && a < 15) bolt(33, 10 - h);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cloud_sheep_spirit_iso;
},
function(){
const baker_bread_peel_iso = (() => {
  // 焼き窯のパン職人　12fps・48コマ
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
  const seg = (a, b, w, c) => line(a[0], a[1], b[0], b[1], w, c);
  function cyl(cx, y, rx, h, top, side) {
    ell(cx, y + h, rx, rx / 2, side);
    rect(Math.ceil(cx - rx - 0.4), Math.round(y), Math.floor(cx + rx + 0.4) - Math.ceil(cx - rx - 0.4) + 1, Math.round(h), side);
    ell(cx, y, rx, rx / 2, top);
  }
  function box(ox, oy, x, y, z, w, d, h, top, left, right) {
    const p = (a, b, c) => [ox + a - b, oy + (a + b) / 2 - c];
    poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
    poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
    poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
  }

  const K = C("#2a1a22"), wh = pal("a8b2d8 d2daf2 ffffff"), skin = pal("c87a5a eea884 fcccaa"), hair = pal("4a2414 74422a"), red = C("#d8364c");
  const apr = pal("b49c70 d8c498 f4e6c0"), pant = pal("2a2c48 444872 5c6292"), shoe = pal("381a14 603426"), wood = pal("7c461c b87832 e4a85a fcce8c"), crust = pal("8a3808 c46c10 eea030 ffd060 ffeaa0");
  const P = (x, y, z) => [23 + x - y, 66 + (x + y) / 2 - z];
  const man = layer(() => {
    for (const y of [-5, 5]) {
      const [x0, y0] = P(0, y, 0);
      group(K, () => { rect(x0 - 3, y0 - 13, 3, 13, pant[2]); rect(x0, y0 - 12, 3, 13, pant[0]); });
      group(K, () => { poly([P(-4, y - 3, 3), P(5, y - 3, 3), P(5, y + 3, 3), P(-4, y + 3, 3)], shoe[1]); poly([P(-4, y + 3, 3), P(5, y + 3, 3), P(5, y + 3, 0), P(-4, y + 3, 0)], shoe[1]); poly([P(5, y - 3, 3), P(5, y + 3, 3), P(5, y + 3, 0), P(5, y - 3, 0)], shoe[0]); });
    }
    group(K, () => box(23, 66, -5, -9, 11, 10, 18, 19, wh[2], wh[1], wh[0]));
    group(K, () => poly([P(6, -7, 23), P(6, 7, 23), P(7, 9, 5), P(7, -9, 5)], apr[2]));
    poly([P(6, -7, 23), P(6, -2, 23), P(7, -3, 5), P(7, -9, 5)], apr[1]);
    seg(P(7, -8, 17), P(7, 8, 17), 1, apr[0]); seg(P(6, -5, 14), P(6, -5, 8), 1, apr[0]);
    poly([P(6, -5, 30), P(6, 5, 30), P(6, 0, 23)], red);
    seg(P(-3, 9, 27), P(-3, 9, 14), 1, wh[0]);
    const [hx, hy] = P(1, 0, 38);
    group(K, () => ell(hx, hy, 9, 9, ramp(skin, lit(hx - 1, hy - 4, 12, 12))));
    ell(hx - 5, hy - 2, 4, 6, hair[1]); ell(hx - 7, hy - 1, 2, 5, hair[0]);
    group(skin[0], () => ell(hx - 3, hy + 1, 2, 2, skin[1]));
    rect(hx + 3, hy - 1, 2, 3, K); px(hx + 3, hy - 1, wh[2]); rect(hx + 2, hy - 3, 4, 1, hair[0]);
    group(skin[0], () => ell(hx + 8, hy + 2, 2, 2, skin[2]));
    curve([hx + 2, hy + 6],[hx + 6, hy + 3],[hx + 9, hy + 7], 2, 2, hair[0]);
    group(K, () => { ell(hx - 4, hy - 15, 6, 5, wh[1]); ell(hx + 2, hy - 17, 7, 6, wh[2]); ell(hx + 7, hy - 13, 5, 4, wh[1]); ell(hx, hy - 12, 8, 4, wh[2]); });
    group(K, () => { cyl(hx, hy - 10, 8, 3, wh[2], wh[1]); });
    ell(hx + 1, hy - 17, 5, 4, wh[2]);
  }, 0);
  function paint(t) {
    const dx = Math.round(2 * Math.sin(t * Math.PI / 24));
    group(K, () => seg(P(0, -10, 27), P(8 + dx, -6, 19), 4, wh[0]));
    stamp(man);
    group(K, () => { seg(P(2 + dx, -2, 19), P(24 + dx, -2, 19), 2, wood[2]); });
    group(K, () => {
      box(23, 66, 22 + dx, -9, 17, 17, 14, 2, wood[3], wood[2], wood[1]);
    });
    const [bx, by] = P(31 + dx, -2, 20);
    group(C("#5a2404"), () => {
      ell(bx, by, 9, 4, crust[1]);
      ell(bx, by - 2, 9, 7, (x, y) => y <= by ? ramp(crust, lit(bx - 2, by - 5, 12, 10))(x, y) : 0);
    });
    for (const k of [-5, 0, 5]) line(bx + k - 2, by - 3 + (k >> 2), bx + k + 2, by - 7 + (k >> 2), 1, crust[4]);
    group(K, () => { seg(P(0, 10, 28), P(5, 10, 19), 4, wh[2]); seg(P(5, 10, 19), P(14 + dx, 0, 20), 4, wh[2]); });
    for (const [x, y, z] of [[15 + dx, -1, 20], [4 + dx, -2, 19]]) {
      const [a, b] = P(x, y, z);
      group(K, () => ell(a, b, 2.5, 2, skin[2]));
    }
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 8) % 24) / 24, y = by - 10 - u * 14, len = 3 + 7 * Math.sin(u * Math.PI), x = bx - 8 + i * 7;
      group(wh[0], () => { for (let j = 0; j < len; j++) rect(x + Math.round(2 * Math.sin(j * 0.7 + t * Math.PI / 12 + i)), Math.round(y - j), 2, 1, wh[2]); });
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
return baker_bread_peel_iso;
},
function(){
const pin_location_bounce_iso = (() => {
  // 跳ねる地図ピン印　12fps・36コマ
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
  function extrude(l, n, c) {
    const side = l.map(v => v ? c : 0);
    for (let k = n; k > 0; k--) stamp(side, k, -(k >> 1));
    stamp(l);
  }

  const K = C("#4c0c2c"), R = pal("7c0e34 a8123a d42040 f43c4e ff7878 ffb4ac"), wh = C("#ffffff"), wS = C("#c8d0ec");
  const B = pal("2c58a8 4484dc 78b4fa bcdcff");
  function paint(t) {
    const u = ((t + 5) % 18) / 18, h = Math.sin(Math.PI * u) * 6, dy = -Math.round(h), sq = h < 3 ? 1 : 0;
    for (let k = 0; k < 2; k++) {
      const v = ((t + k * 18 + 8) % 36) / 36, rx = 14 + 16 * v;
      ring(40, 57, rx + 1, (rx + 1) / 2, 0, 1, B[1], 0);
      ring(40, 57, rx, rx / 2, 0, v < 0.6 ? 2 : 1, v < 0.7 ? wh : B[3]);
      ring(40, 57, rx - 1, (rx - 1) / 2, 0, 1, B[2], -1);
    }
    ell(40, 57, 12 - h * 0.6, 6 - h * 0.3, B[1]); ell(40, 57, 7 - h * 0.5, 3.5 - h * 0.25, B[0]);
    const cy = 27 + dy + sq;
    const face = layer(() => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI * (0.8 + i / 24 * 1.4), x = Math.cos(a) * (14 + sq), y = Math.sin(a) * (14 - sq);
        pts.push([37 + x, cy + y + x * 0.25]);
      }
      pts.push([37, 57 + dy]);
      poly(pts, ramp([R[1], R[2], R[3], R[4]], (x, y) => clamp(0.72 - (x - 37) / 40 - (y - cy) / 55), 0.7));
    });
    group(K, () => extrude(face, 7, R[0]));
    for (let k = 3; k <= 6; k += 3) curve([37 - 14 + k, cy - 8 - (k >> 1)],[37 - 2 + k, cy - 21 - (k >> 1)],[37 + 12 + k, cy - 7], 1, 1, R[1]);
    ell(37, cy, 8, 8, (x, y) => R[0]);
    ell(37, cy, 6.5, 7, wS);
    ell(36, cy, 5, 6, wh);
    curve([26, cy - 2],[27, cy - 11],[35, cy - 13], 2, 1, R[5]);
    px(27, cy + 3, R[5]); px(27, cy + 4, R[5]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 36);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pin_location_bounce_iso;
},
function(){
const quokka_smile_iso = (() => {
  // ほほえむクオッカ　12fps・48コマ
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
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };

  const K = C("#2c1618"), F = pal("5c2e18 824620 a8622e c8823e e0a05a f4c07c"), cr = pal("d0a070 ecc894 ffe4ba"), pk = C("#ff9296"), wh = C("#ffffff");
  const fur = (cx, cy, r) => ramp([F[1], F[2], F[3], F[4]], lit(cx - 2, cy - 2, r + 3, r + 3));
  const tail = layer(() => {
    group(K, () => curve([46,56],[66,58],[66,42], 8, 4, F[1]));
    curve([48,54],[63,54],[64,43], 2, 1, F[3]);
  }, 0);
  const body = layer(() => {
    group(K, () => { ell(48, 60, 8, 4, F[1]); ell(46, 59, 4, 2, F[2]); });
    group(K, () => ell(38, 49, 14, 13, fur(38, 47, 16)));
    group(K, () => ell(34, 51, 8, 9, ramp(cr, lit(32, 48, 11, 12))));
    group(K, () => { ell(29, 65, 9, 4, F[2]); ell(26, 64, 4, 2, F[4]); });
    px(22, 66, K); px(25, 68, K); px(29, 68, K);
  }, 0);
  const head = layer(() => {
    group(K, () => { ell(47, 14, 6, 7, F[1]); ell(47, 15, 3, 4, C("#e8787c")); });
    group(K, () => ell(36, 28, 17, 15, fur(36, 28, 17)));
    group(K, () => { ell(22, 18, 6, 7, F[2]); ell(22, 19, 3, 4, pk); });
    ell(24, 25, 7, 4, F[4]);
    group(F[0], () => { ell(29, 35, 10, 7, ramp(cr, lit(26, 32, 13, 10))); });
    ell(28, 31, 5, 4, cr[2]);
  }, 0);
  function paint(t) {
    const u = t % 24, hop = u < 12 ? Math.round(Math.sin(u / 12 * Math.PI) * 3) : 0, hy = -hop + (u >= 12 && u < 15 ? 1 : 0);
    stamp(tail, 0, -hop);
    stamp(body, 0, -hop);
    stamp(head, 0, hy);
    for (const [x, y] of [[23, 26], [38, 29]]) {
      if (t >= 38 && t < 42) { rect(x, y + 2 + hy, 3, 1, K); px(x - 1, y + 3 + hy, K); px(x + 3, y + 3 + hy, K); }
      else { rect(x, y + hy, 3, 4, K); rect(x, y + hy, 1, 2, wh); }
    }
    rect(26, 31 + hy, 4, 2, K); px(27, 33 + hy, K);
    ell(28, 36 + hy, 5, 4, (x, y) => y >= 36 + hy + ((x - 28) >> 2) ? K : 0);
    ell(28, 39 + hy, 2, 1, C("#f46a78"));
    px(21, 34 + hy, K); px(22, 35 + hy, K); px(35, 37 + hy, K); px(34, 38 + hy, K);
    rect(19, 31 + hy, 3, 2, pk); rect(41, 35 + hy, 4, 2, pk);
    for (const [x, y] of [[27, 47], [39, 50]]) {
      group(K, () => { ell(x, y - hop, 3, 4, F[3]); });
      px(x - 1, y + 2 - hop, F[0]); px(x + 1, y + 2 - hop, F[0]);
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
return quokka_smile_iso;
},
function(){
const baked_apple_cinnamon_iso = (() => {
  // 焼き林檎のバニラ添え　12fps・48コマ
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

  const K = C("#2c0e1a"), A = pal("6c0c1c a01a28 cc2c2c ea4c34 ff8448 ffc088"), top = pal("58180a 90341a"), van = pal("e0bc7c f8e2a8 fff4d4 ffffff");
  const cin = pal("6a3010 a85c24 d89450"), pl = pal("93a2cc bccae8 e4ecfa ffffff"), sauce = C("#e8981c");
  const base = layer(() => {
    group(K, () => { ell(40, 58, 31, 15, pl[0]); ell(40, 55, 31, 15, pl[2]); });
    ring(40, 55, 29, 14, 0, 1, pl[3], -1); ell(40, 57, 22, 10, pl[1]); ell(41, 58, 20, 9, pl[2]);
    ell(19, 59, 4, 2, sauce); ell(56, 64, 5, 2, sauce); px(25, 64, sauce);
  }, 0);
  const apple = layer(() => {
    const shade = ramp([A[0], A[1], A[2], A[3], A[4]], (x, y) => clamp(lit(36, 40, 26, 24)(x, y) * 1.05 + 0.04 + (hash(x, y >> 2) - 0.5) * 0.14));
    group(K, () => { ell(32, 45, 14, 17, shade); ell(48, 45, 14, 17, shade); ell(40, 47, 18, 16, shade); });
    curve([29,34],[22,48],[32,60], 1, 1, A[1]); curve([52,34],[59,48],[50,60], 1, 1, A[0]);
    for (let i = 0; i < 34; i++) { const x = 20 + (hash(i, 1) * 40 | 0), y = 38 + (hash(i, 2) * 22 | 0); if (T[y * S + x]) px(x, y, i % 3 ? A[4] : A[0]); }
    group(A[0], () => ell(40, 33, 16, 8, top[1])); ell(40, 34, 12, 5, top[0]);
    curve([23,46],[23,36],[31,33], 3, 1, A[5]); rect(23, 49, 2, 3, A[5]);
  }, 0);
  const stick = layer(() => {
    group(K, () => line(44, 30, 60, 11, 6, cin[1]));
    line(43, 28, 58, 10, 1, cin[2]); line(46, 32, 62, 14, 1, cin[0]);
    group(K, () => ell(60, 11, 3, 3, cin[2])); px(60, 11, cin[0]); px(59, 12, cin[0]);
  }, 0);
  function paint(t) {
    const drip = Math.round(1.5 + 1.5 * Math.sin(t * Math.PI / 24));
    stamp(base);
    stamp(apple);
    stamp(stick);
    group(C("#8c5c30"), () => {
      ell(39, 33, 13, 5, van[1]);
      ell(38, 27, 10, 9, ramp(van, lit(35, 23, 13, 12)));
      rect(27, 33, 4, 6 + drip, van[1]); ell(28.5, 39 + drip, 2, 2, van[1]);
      rect(45, 33, 4, 4 + (3 - drip), van[1]); ell(46.5, 37 + (3 - drip), 2, 2, van[1]);
    });
    curve([31,27],[38,22],[46,27], 1, 1, van[0]); curve([32,32],[39,37],[48,32], 1, 1, van[0]);
    rect(28, 34, 1, 5 + drip, van[2]); px(36, 22, van[3]); px(37, 22, van[3]);
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24 + 12) % 48) / 48, y = 27 - u * 10, len = 3 + 8 * Math.sin(u * Math.PI), x = i ? 22 : 14;
      group(pl[0], () => { for (let j = 0; j < len; j++) rect(x + Math.round(2.5 * Math.sin(j * 0.6 - t * Math.PI / 12 + i * 2)), Math.round(y - j + i * 3), 2, 1, pl[3]); });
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
return baked_apple_cinnamon_iso;
},
function(){
const braided_beard_iso = (() => {
  // 三つ編みひげ　12fps・48コマ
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
  const seg = (a, b, w, c) => line(a[0], a[1], b[0], b[1], w, c);
  function extrude(l, n, c) {
    const side = l.map(v => v ? c : 0);
    for (let k = n; k > 0; k--) stamp(side, k, -(k >> 1));
    stamp(l);
  }
  function cyl(cx, y, rx, h, top, side) {
    ell(cx, y + h, rx, rx / 2, side);
    rect(Math.ceil(cx - rx - 0.4), Math.round(y), Math.floor(cx + rx + 0.4) - Math.ceil(cx - rx - 0.4) + 1, Math.round(h), side);
    ell(cx, y, rx, rx / 2, top);
  }

  const K = C("#3c1c0c"), H = pal("7c400c a86010 d48a1c f4b430 ffd85c fff0a8"), skin = pal("b47050 d89470 f6bc94 ffd8b8"), G = pal("7a4c08 c89014 ffd03c fff6b8"), lip = C("#a83c34");
  const Q = (u, v, d = 0) => [39 + u - d, 30 + v + u * 0.34 + d * 0.5];
  const head = layer(() => {
    const face = layer(() => poly([Q(-18, -2), Q(-16, -13), Q(-7, -19), Q(7, -19), Q(16, -13), Q(18, -2)], ramp([skin[1], skin[2], skin[3]], (x, y) => clamp(1.1 - (x - 24) / 40 - (y - 6) / 40))));
    group(K, () => extrude(face, 7, skin[0]));
    for (const u of [-11, 11]) { const [x, y] = Q(u, -9, 3); ell(x, y, 3.5, 2, C("#ee8c7c")); }
  }, 0);
  const nose = layer(() => {
    const [nx, ny] = Q(0, -8, 5);
    group(skin[0], () => ell(nx, ny, 5.5, 6, ramp([skin[0], skin[1], skin[2], skin[3]], lit(nx - 2, ny - 3, 8, 8))));
    px(nx - 3, ny + 3, K); px(nx - 2, ny + 3, K); px(nx + 2, ny + 4, K); px(nx + 3, ny + 4, K);
    px(nx - 2, ny - 3, C("#fff0e0")); px(nx - 1, ny - 3, C("#fff0e0"));
  }, 0);
  const mass = layer(() => {
    const front = layer(() => poly([Q(-18, -2), Q(18, -2), Q(17, 8), Q(11, 16), Q(6, 13), Q(0, 20), Q(-6, 13), Q(-11, 16), Q(-17, 8)], ramp([H[2], H[3], H[4]], (x, y) => clamp(1.15 - (x - 20) / 44 - (y - 28) / 30))));
    group(K, () => extrude(front, 6, H[1]));
    for (let i = -7; i <= 7; i++) seg(Q(i * 2.3, 2), Q(i * 1.7, 13 + hash(i, 2) * 3), 1, i % 2 ? H[2] : H[4]);
  }, 0);
  const stache = layer(() => {
    const P2 = (u, v) => Q(u, v, 5);
    group(K, () => { curve(P2(-1, -1), P2(-12, -5), P2(-23, 5), 8, 2, H[4]); curve(P2(1, -1), P2(12, -5), P2(23, 4), 8, 2, H[3]); });
    curve(P2(-2, -2), P2(-11, -5), P2(-18, 0), 2, 1, H[5]); curve(P2(2, -2), P2(11, -5), P2(18, 0), 2, 1, H[5]);
    curve(P2(-3, 1), P2(-12, -1), P2(-20, 5), 1, 1, H[2]); curve(P2(3, 1), P2(12, -1), P2(20, 4), 1, 1, H[1]);
  }, 0);
  function braid(x, y, n, lean, sway) {
    const off = i => Math.round(lean * i + sway * (i / n) * (i / n));
    const ex = x + off(n), ey = y + n * 4;
    group(K, () => {
      poly([[ex - 3, ey + 2],[ex + 4, ey + 2],[ex + 6 + sway, ey + 10],[ex + 2 + sway, ey + 8],[ex + sway, ey + 11],[ex - 2 + sway, ey + 8],[ex - 5 + sway, ey + 10]], H[3]);
      line(ex, ey + 3, ex + sway, ey + 9, 1, H[5]); line(ex + 2, ey + 3, ex + 4 + sway, ey + 9, 1, H[1]);
    });
    for (let i = n - 1; i >= 0; i--) {
      const s = i % 2 ? 1 : -1, cx = x + off(i) + s, cy = y + i * 4 + 1;
      group(K, () => ell(cx, cy, 4, 3, ramp([H[1], H[2], H[3], H[4]], lit(cx - 2, cy - 2, 6, 5))));
      line(cx - s * 3, cy + 2, cx + s * 2, cy - 2, 1, H[5]);
    }
    group(K, () => { cyl(ex, ey - 1, 4, 3, G[2], G[1]); });
    rect(ex - 3, ey, 2, 2, G[3]); rect(ex + 2, ey, 2, 3, G[0]);
  }
  function paint(t) {
    const s = Math.round(3.5 * Math.sin(t * Math.PI / 24)), s2 = Math.round(3 * Math.sin(t * Math.PI / 24 - 0.9));
    stamp(head);
    const L = Q(-13, 12), R = Q(13, 12), M = Q(0, 15, 3);
    braid(Math.round(L[0]), Math.round(L[1]), 3, -0.8, s2);
    braid(Math.round(R[0]), Math.round(R[1]), 3, 0.8, s2);
    stamp(mass);
    braid(Math.round(M[0]), Math.round(M[1]), 4, 0, s);
    const [mx, my] = Q(0, 2, 5);
    ell(mx, my, 4, 1.5, lip);
    stamp(stache);
    stamp(nose);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return braided_beard_iso;
},
function(){
const cold_compress_pack_iso = (() => {
  // 保冷ジェルパック　12fps・48コマ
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
  function box(ox, oy, x, y, z, w, d, h, top, left, right) {
    const p = (a, b, c) => [ox + a - b, oy + (a + b) / 2 - c];
    poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
    poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
    poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
  }

  const K = C("#1c3664"), pl = pal("7cacdc acd4f4 dcf2ff"), gel = pal("1c5ca4 2c80cc 48a8e8 80d0f8 c8f0ff"), wh = C("#ffffff");
  const P = (x, y, z) => [34 + x - y, 54 + (x + y) / 2 - z];
  const pack = layer(() => {
    group(K, () => box(34, 54, -16, -5, -6, 34, 10, 36, pl[2], pl[1], pl[0]));
    for (let x = -14; x < 18; x += 4) {
      seg(P(x, 5, 30), P(x, 5, 27), 1, pl[0]); seg(P(x, 5, -3), P(x, 5, -6), 1, pl[0]);
      seg(P(x + 1, 5, 30), P(x + 1, 5, 27), 1, wh); seg(P(x, -4, 30), P(x, 4, 30), 1, pl[1]);
    }
    group(pl[0], () => poly([P(-13, 5, 25), P(15, 5, 25), P(15, 5, -1), P(-13, 5, -1)], ramp([gel[0], gel[1], gel[2]], (x, y) => clamp(1.05 - (x - 18) / 70 - (y - 24) / 80))));
    seg(P(18, -3, 26), P(18, -3, -3), 2, pl[1]);
    seg(P(-15, 5, 27), P(-15, 5, -3), 1, wh);
  }, 0);
  function paint(t) {
    stamp(pack);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
      const [x, y] = P(-9 + i * 5.3 + (j % 2 ? 1 : -1), 5, 21 - j * 6.3 + Math.sin(t * Math.PI / 12 + i * 1.7 + j));
      const cx = Math.round(x), cy = Math.round(y);
      ball(cx, cy, 2.6, 2.6, [gel[1], gel[2], gel[3], gel[4]]);
      px(cx - 1, cy - 1, wh);
    }
    const c = -20 + (t % 48) * 3;
    for (let k = 0; k < 3; k++) seg(P(c + k * 1 + (k === 2 ? 2 : 0), 5, 25), P(c - 14 + k + (k === 2 ? 2 : 0), 5, -1), 1, (x, y) => {
      const u = x - 34 + 5, z = 54 + (u + 5) / 2 - y;
      return u > -13 && u < 15 && z > -1 && z < 25 ? (k === 2 ? gel[3] : gel[4]) : 0;
    });
    [[-11,21,0],[10,1,16],[11,20,30],[-8,3,40]].forEach(([x, z, d]) => {
      const u = (t + d) % 24, p = P(x, 5, z);
      star(Math.round(p[0]), Math.round(p[1]), u < 12 ? Math.max(1, Math.round(3 * Math.sin(u / 12 * Math.PI))) : 1, wh, gel[0]);
    });
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48, p = P(-13 + i * 9, 0, 34 + u * 9), r = 4.5 * (1 - u) + 1.5;
      const x = p[0] + Math.round(2 * Math.sin(u * 6.28 + i)), y = p[1];
      group(pl[0], () => { ell(x, y, r, r * 0.75, wh); ell(x + r, y + 1, r * 0.7, r * 0.55, pl[2]); ell(x - r * 0.9, y + 1, r * 0.55, r * 0.45, pl[2]); });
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
return cold_compress_pack_iso;
},
function(){
const electric_ice_crusher_iso = (() => {
  // 電動クラッシュ氷機　12fps・48コマ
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

  const K = C("#182648"), B = pal("26669a 3c94c4 5cbee2 94def4 d4f6ff"), red = pal("a81c38 ee4458 ffa0a8"), st = pal("7884a4 c8d4ec ffffff");
  const ice = pal("6cbce4 b4e8fa e8faff"), gl = pal("8cc0e0 c4e6f6 ecfaff"), dk = C("#263a62");
  const P = (x, y, z) => [40 + x - y, 59 + (x + y) / 2 - z];
  const base = layer(() => {
    group(K, () => box(40, 59, -14, -13, 0, 28, 26, 6, B[3], B[2], B[1]));
    group(K, () => box(40, 59, -13, -12, 6, 9, 24, 18, B[3], B[2], B[1]));
    seg(P(-4, 9, 10), P(-4, 9, 21), 1, B[4]);
  }, 0);
  const head = layer(() => {
    group(K, () => box(40, 59, -13, -12, 23, 24, 24, 11, B[3], B[2], B[1]));
    seg(P(-12, 12, 33), P(10, 12, 33), 1, B[4]); seg(P(11, 11, 33), P(11, -11, 33), 1, B[4]);
    poly([P(-13, 12, 26), P(11, 12, 26), P(11, 12, 24), P(-13, 12, 24)], B[1]);
    group(K, () => { poly([P(-9, 8, 43), P(9, 8, 43), P(5, 5, 35), P(-5, 5, 35)], gl[1]); poly([P(9, -8, 43), P(9, 8, 43), P(5, 5, 35), P(5, -5, 35)], gl[0]); poly([P(-9, -8, 43), P(9, -8, 43), P(9, 8, 43), P(-9, 8, 43)], gl[2]); });
    poly([P(-7, -6, 43), P(7, -6, 43), P(7, 6, 43), P(-7, 6, 43)], gl[0]);
    const [bx, by] = P(-1, 12, 29);
    group(K, () => ell(bx, by, 5, 5, dk));
    const [kx, ky] = P(11, 2, 29);
    group(K, () => ell(kx, ky, 3, 3.5, red[1])); px(kx - 1, ky - 1, red[2]); px(kx - 2, ky - 1, red[2]);
  }, 0);
  function cube(x, y, z) {
    group(ice[0], () => box(40, 59, x, y, z, 5, 5, 5, ice[2], ice[1], ice[0]));
  }
  function paint(t) {
    const sh = [0, 1, 0, -1][t % 4], c = t % 24, h = 2 + Math.floor((t % 48) / 48 * 7);
    stamp(base);
    const hh = Math.round(h * 1.4);
    for (let y = 47; y <= 65; y++) for (let x = 26; x <= 62; x++) {
      const u = (x - 45) / 13, base0 = 61 - Math.abs(x - 45) * 0.1;
      const top = base0 - hh * (1 - u * u) - hash(x >> 1, 3) * 2;
      if (Math.abs(u) <= 1 && y >= top && y <= base0 + 4 - u * u * 3) px(x, y, [ice[2], ice[1], ice[2], ice[0]][hash((x + y) >> 1, y >> 1) * 4 | 0]);
    }
    for (let i = 0; i < 6; i++) {
      const u = ((t * 2 + i * 5) % 14) / 14, a = P(-1, 8, 20);
      rect(a[0] - 3 + (i * 5) % 8, Math.round(a[1] + 4 + u * (15 - hh)), 2, 2, i % 2 ? ice[0] : ice[1]);
    }
    for (const [x, y] of [[12, 11], [12, -12], [-3, 11]]) {
      seg(P(x, y, 6), P(x, y, 17), 2, K); seg(P(x, y, 7), P(x, y, 17), 1, gl[2]);
    }
    seg(P(-3, 12, 17), P(12, 12, 17), 1, gl[0]); seg(P(12, 12, 17), P(12, -12, 17), 1, gl[0]);
    stamp(head, sh, 0);
    cube(-6, -3, 40); cube(1, 0, 39);
    if (c < 12) cube(-3, -3, 48 - Math.round(c * 0.7));
    const [bx, by] = P(-1, 12, 29), a = t * Math.PI / 8;
    for (let k = 0; k < 2; k++) {
      const x = Math.cos(a + k * Math.PI / 2) * 4, y = Math.sin(a + k * Math.PI / 2) * 4;
      line(bx + sh - x, by - y, bx + sh + x, by + y, 1, k ? st[0] : st[2]);
    }
    rect(bx + sh - 1, by - 1, 3, 3, st[1]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return electric_ice_crusher_iso;
},
function(){
const table_curling_iso = (() => {
  // 卓上ミニカーリング　12fps・60コマ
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
  function cyl(cx, y, rx, h, top, side) {
    ell(cx, y + h, rx, rx / 2, side);
    rect(Math.ceil(cx - rx - 0.4), Math.round(y), Math.floor(cx + rx + 0.4) - Math.ceil(cx - rx - 0.4) + 1, Math.round(h), side);
    ell(cx, y, rx, rx / 2, top);
  }
  function box(ox, oy, x, y, z, w, d, h, top, left, right) {
    const p = (a, b, c) => [ox + a - b, oy + (a + b) / 2 - c];
    poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
    poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
    poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
  }

  const K = C("#2c1610"), wood = pal("7a421c a86830 d0914a e8b46a fcd692"), blue = pal("1c4cac 3078e0 68acff"), wh = C("#ffffff"), red = pal("8c1028 c82040 f03c50 ff9098"), gr = pal("646c84 a0a8c0 dce2f2"), gold = pal("b4740c ffd83a");
  const P = (x, y, z) => [42 + x - y, 40 + (x + y) / 2 - z];
  const lane = layer(() => {
    group(K, () => box(42, 40, -12, -21, -2, 24, 45, 5, wood[3], wood[2], wood[1]));
    for (const x of [-6, 0, 6]) seg(P(x, -20, 3), P(x, 23, 3), 1, wood[2]);
    for (const x of [-9, 3]) seg(P(x, Math.max(-19, -18 + x), 3), P(x, 6 + x, 3), 1, wood[4]);
    seg(P(-11, -20, 3), P(-11, 23, 3), 1, wood[4]); seg(P(11, -20, 3), P(11, 23, 3), 1, wood[0]);
    const [tx, ty] = P(0, -11, 3);
    group(blue[0], () => ell(tx, ty, 13, 6.5, blue[1]));
    ell(tx, ty, 9, 4.5, wh); ell(tx, ty, 5.5, 2.8, blue[1]); ell(tx, ty, 2, 1, red[2]);
  }, 0);
  function paint(t) {
    const tt = (t + 36) % 60;
    const e = tt < 30 ? 1 - Math.pow(1 - tt / 30, 3) : tt < 50 ? 1 : 1 - (tt - 50) / 10;
    const [sx, sy] = P(0, 16 - 27 * e, 3), x = Math.round(sx), y = Math.round(sy);
    stamp(lane);
    if (tt > 1 && tt < 20) for (let i = 0; i < 3; i++) line(x - 14 - i, y + 1 + i * 3, x - 8, y - 2 + i * 3, 1, i % 2 ? blue[2] : wh);
    group(K, () => { cyl(x, y - 4, 8, 4, gr[2], gr[1]); });
    ell(x, y - 4, 7, 3.5, red[1]); ell(x - 1, y - 5, 5, 2.5, red[2]); px(x - 3, y - 5, red[3]);
    ring(x, y - 2, 8, 4, 0, 1, gr[0], 1);
    group(K, () => { rect(x - 1, y - 9, 2, 4, gr[2]); curve([x - 1, y - 9],[x, y - 11],[x + 5, y - 9], 2, 2, red[2]); });
    px(x, y - 10, red[3]);
    if (tt >= 30 && tt < 46) {
      const r = Math.round(6 * Math.sin((tt - 30) / 16 * Math.PI));
      star(x + 11, y - 12, r, wh, gold[0]); star(x - 13, y + 1, r - 2, gold[1], gold[0]);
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
return table_curling_iso;
},
function(){
const clip_dispenser_iso = (() => {
  // 磁石のクリップ入れ　12fps・48コマ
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

  const K = C("#241830"), navy = pal("1c2450 30407c 4a5ca0 7c90cc"), gl = pal("74b4d8 a8daf0 d8f2fc f8feff"), wh = C("#ffffff"), cap = pal("5c607c 9498b4 d8dcec");
  const cols = pal("ee3b50 ffc927 2f86e8 38b860 ff72b0 9a5ce0 ff8a1e");
  const clipShape = [[-2,1],[4,1],[6,-1],[4,-3],[-5,-3],[-7,0],[-5,3],[5,3]];
  function clip(cx, cy, a, c) {
    const cs = Math.cos(a) * 1.15, sn = Math.sin(a) * 1.15;
    const p = clipShape.map(([u, v]) => [Math.round(cx + u * cs - v * sn), Math.round(cy + (u * sn + v * cs) * 0.75)]);
    group(K, () => { for (let i = 1; i < p.length; i++) line(p[i-1][0], p[i-1][1], p[i][0], p[i][1], 1, c); });
  }
  const jar = layer(() => {
    group(K, () => { cyl(40, 60, 20, 5, navy[2], navy[1]); });
    rect(40, 68, 20, 2, navy[0]); ell(40, 60, 16, 8, navy[1]); ring(40, 60, 18, 9, 0, 1, navy[3], 1);
    group(K, () => ell(40, 47, 21, 19, (x, y) => {
      if (y > 61 + Math.sqrt(Math.max(0, 1 - Math.pow((x - 40) / 18, 2))) * 3) return 0;
      const d = Math.hypot((x - 40) / 21.4, (y - 47) / 19.4);
      return d > 0.88 ? gl[0] : d > 0.7 ? gl[1] : x + y > 92 ? gl[1] : gl[2];
    }));
    ring(40, 60, 17, 8, 0, 1, gl[3], 1);
    clip(32, 56, 0.4, cols[2]); clip(48, 57, -0.45, cols[0]); clip(40, 61, 1.7, cols[3]);
    curve([23,48],[22,36],[33,31], 2, 2, wh); rect(23, 51, 2, 3, wh); curve([52,58],[58,52],[58,45], 1, 1, gl[3]);
    group(K, () => { cyl(40, 27, 12, 3, cap[2], cap[1]); }); ring(40, 27, 9, 4.5, 0, 1, cap[0]);
  }, 0);
  function paint(t) {
    stamp(jar);
    const list = [[29,22,-0.7,0],[39,15,1.35,1],[51,18,0.5,2],[54,24,-0.9,3],[32,18,0.45,4],[45,22,-1.45,5],[41,26,0.1,6]];
    list.forEach(([x, y, a, c], i) => {
      const s = Math.sin(t * Math.PI / 8 + i * 1.9) * Math.max(0.25, Math.sin(t * Math.PI / 48 + 0.6));
      clip(x + Math.round(s), y, a + 0.28 * s, cols[c]);
    });
    star(65, 12, Math.round(4 * Math.max(0, Math.sin(t * Math.PI / 12))), wh, cap[0]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clip_dispenser_iso;
}
]);
