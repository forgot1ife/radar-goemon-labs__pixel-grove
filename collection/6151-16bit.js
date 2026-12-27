window.pixelBatch("6151-16bit",[
function(){
const cloud_sheep_spirit_16bit = (() => {
  // 雷雲を纏う綿羊精　12fps・48コマ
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

  const K = C("#251728"), sh = C("#a9b4de"), md = C("#dbe4fb"), wh = C("#ffffff");
  const face = C("#ffd9c4"), faceD = C("#e8a996"), pink = C("#ff8298"), leg = C("#6a5378"), hoof = C("#45304f");
  const yel = C("#ffe338"), yelD = C("#c9720c"), yelH = C("#fff9b8");
  const wool = [[38,35,13],[27,37,10],[49,38,10],[31,28,9],[44,27,9],[39,44,11],[28,45,8],[49,45,8],[54,32,5]];
  const body = layer(() => {
    for (const [x, y, r] of wool) ell(x, y, r, r, sh);
    for (const [x, y, r] of wool) ell(x - 1, y - 2, r - 2, r - 2, md);
    for (const [x, y, r] of wool) ell(x - 2, y - 4, r - 5, r - 5, wh);
    for (const [x, y] of [[36,31],[47,36],[40,43],[31,46],[50,45],[44,24]]) ring(x, y, 3, 2, 0, 1, sh, 1);
  }, K);
  const head = layer(() => {
    poly([[15,31],[6,33],[8,38],[16,37]], faceD);
    poly([[27,31],[36,33],[34,38],[26,37]], faceD);
    ell(21, 36, 8, 9, face);
    ell(21, 26, 6, 4, wh); ell(16, 29, 4, 3, md); ell(26, 29, 4, 3, md); ell(20, 25, 3, 2, wh);
  }, K);
  const bolt = (x, y) => group(yelD, () => {
    poly([[x+3,y],[x+9,y],[x+6,y+5],[x+9,y+5],[x+1,y+14],[x+3,y+8],[x,y+8]], yel);
    line(x + 4, y + 1, x + 2, y + 7, 1, yelH);
  });
  function paint(t) {
    const h = Math.round(Math.abs(Math.sin(t * Math.PI / 24)) * 6), tuck = h > 2 ? 2 : 0;
    group(K, () => {
      for (const x of [23, 31, 43, 50]) { rect(x, 49 - h, 4, 9 - tuck, leg); rect(x, 56 - h - tuck, 4, 2, hoof); }
    });
    stamp(body, 0, -h);
    stamp(head, 0, -h);
    for (const x of [17, 24]) { rect(x, 34 - h, 2, 3, K); px(x, 34 - h, wh); }
    rect(14, 39 - h, 3, 1, pink); rect(26, 39 - h, 3, 1, pink);
    rect(20, 39 - h, 3, 1, faceD);
    px(20, 41 - h, K); px(21, 40 - h, K); px(22, 41 - h, K);
    const a = t % 24;
    if (a < 9) bolt(50, 14 - h);
    if (a < 5 || (a >= 12 && a < 20)) bolt(9, 12 - h);
    if (a >= 7 && a < 15) bolt(36, 9 - h);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cloud_sheep_spirit_16bit;
},
function(){
const baker_bread_peel_16bit = (() => {
  // 焼き窯のパン職人　12fps・48コマ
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
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };

  const K = C("#251728"), wh = C("#ffffff"), whS = C("#c9d3ec"), skin = C("#f6c59c"), skinS = C("#d38c66");
  const hair = C("#6b3a24"), red = C("#d9364a"), apr = C("#eadcbc"), aprS = C("#c4ad86"), pant = C("#474a72"), shoe = C("#4a2a22");
  const wood = C("#d28e42"), woodH = C("#f4c177"), woodD = C("#8f5424"), crustL = C("#ffe08a"), steam = C("#ffffff"), steamE = C("#8fa3d4");
  const bread = pal("8c4514 c9741f f0a53a ffd066");
  const man = layer(() => {
    group(K, () => { rect(15, 48, 6, 10, pant); rect(24, 48, 6, 10, pant); rect(13, 57, 9, 4, shoe); rect(24, 57, 10, 4, shoe); });
    group(K, () => {
      poly([[15,32],[30,32],[33,50],[12,50]], wh);
      poly([[15,32],[18,32],[16,50],[12,50]], whS);
      poly([[17,39],[29,39],[32,54],[15,54]], apr);
      poly([[17,39],[20,39],[19,54],[15,54]], aprS);
      rect(18, 42, 12, 1, aprS);
      poly([[19,31],[28,31],[24,38]], red);
    });
    group(K, () => { ell(22, 25, 8, 8, skin); ell(17, 23, 3, 5, hair); rect(16, 18, 13, 3, hair); });
    ell(19, 26, 1.5, 2, skinS);
    rect(26, 23, 2, 3, K); rect(25, 21, 4, 1, hair);
    rect(25, 28, 6, 2, hair); px(30, 25, skinS); px(30, 26, skin); px(22, 27, C("#ef8f7e")); px(23, 27, C("#ef8f7e"));
    group(K, () => {
      ell(17, 11, 6, 5, wh); ell(24, 10, 7, 5, wh); ell(29, 13, 5, 4, wh); rect(15, 13, 15, 6, wh);
      rect(15, 17, 15, 2, whS); ell(17, 13, 2, 2, whS); rect(22, 9, 1, 5, whS);
    });
  });
  const shade = ramp(bread, lit(50, 37, 10, 8));
  function paint(t) {
    const dx = Math.round(2 * Math.sin(t * Math.PI / 24));
    stamp(man);
    group(K, () => { line(17, 36, 17 + dx, 45, 4, whS); });
    group(K, () => {
      line(15 + dx, 47, 42 + dx, 43, 3, wood);
      ell(50 + dx, 43, 11, 3, woodD);
      ell(50 + dx, 42, 11, 2, woodH);
    });
    group(C("#6a300c"), () => {
      ell(50 + dx, 40, 9, 7, (x, y) => y <= 41 ? shade(x - dx, y) : 0);
      for (const x of [45, 50, 55]) line(x + dx, 37, x + 2 + dx, 34, 1, crustL);
    });
    group(K, () => { line(27, 35, 29, 42, 4, wh); line(29, 42, 33 + dx, 44, 4, wh); });
    group(K, () => { ell(34 + dx, 44, 2, 2, skin); ell(18 + dx, 46, 2, 2, skin); });
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 8) % 24) / 24, y = 31 - u * 14, len = 3 + 6 * Math.sin(u * Math.PI), x = 43 + i * 7 + dx;
      group(steamE, () => {
        for (let j = 0; j < len; j++) rect(x + Math.round(2 * Math.sin(j * 0.8 + t * Math.PI / 12 + i)), Math.round(y - j), 2, 1, steam);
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
return baker_bread_peel_16bit;
},
function(){
const pin_location_bounce_16bit = (() => {
  // 跳ねる地図ピン印　12fps・36コマ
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

  const K = C("#4a1030"), r0 = C("#a5123a"), r1 = C("#e0263f"), wh = C("#ffffff"), wS = C("#cdd9f5");
  const reds = pal("a5123a d01f3c f0384a ff7a78"), blue = C("#3567c8"), blueL = C("#6fa4f5"), waveE = C("#4f8fe0");
  function paint(t) {
    const u = ((t + 5) % 18) / 18, h = Math.sin(Math.PI * u) * 7, dy = -Math.round(h), sq = h < 3 ? 1 : 0;
    for (let k = 0; k < 2; k++) {
      const v = ((t + k * 18 + 8) % 36) / 36, rx = 12 + 14 * v;
      group(waveE, () => ring(34, 55, rx, rx * 0.28, 0, v < 0.6 ? 2 : 1, wh));
    }
    ell(34, 55, 11 - h * 0.6, 3.5 - h * 0.15, blue);
    ell(34, 55, 6 - h * 0.45, 1.5, blueL);
    group(K, () => {
      const cy = 26 + dy + sq, rx = 15 + sq, ry = 15 - sq;
      poly([[34 - rx + 2, cy + 7],[34 + rx - 2, cy + 7],[35, 54 + dy],[33, 54 + dy]], (x) => x < 34 ? r1 : r0);
      ell(34, cy, rx, ry, ramp(reds, lit(34, cy, rx * 1.15, ry * 1.15)));
      ell(34, cy, 8, 8, r0);
      ell(34, cy, 7, 7, wS);
      ell(33, cy - 1, 5, 5, wh);
      ell(25, cy - 7, 2, 3, C("#ffc2bc"));
      px(28, cy - 11, wh); px(29, cy - 11, wh);
    });
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 36);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pin_location_bounce_16bit;
},
function(){
const quokka_smile_16bit = (() => {
  // ほほえむクオッカ　12fps・48コマ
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
  const ball = (cx, cy, rx, ry, cols) => ell(cx, cy, rx, ry, ramp(cols, lit(cx, cy, rx, ry)));

  const K = C("#2a1620"), d = C("#7a4526"), m = C("#ad6c38"), l = C("#d49656"), cr = C("#f4d2a2"), crS = C("#d9a874");
  const pk = C("#ff9292"), tg = C("#f26a78"), wh = C("#ffffff");
  const tail = layer(() => curve([43,53],[58,60],[59,44], 7, 4, d), K);
  const body = layer(() => {
    group(K, () => { ell(24, 59, 7, 3, d); ell(44, 59, 7, 3, d); px(19, 60, K); px(22, 61, K); px(46, 61, K); px(49, 60, K); });
    group(K, () => { ball(34, 47, 13, 12, [d, m, l]); ell(34, 50, 8, 8, cr); ell(34, 54, 6, 4, crS); ell(34, 52, 6, 5, cr); });
  }, K);
  const head = layer(() => {
    group(K, () => { ell(20, 14, 6, 6, m); ell(48, 14, 6, 6, m); ell(20, 15, 3, 3, pk); ell(48, 15, 3, 3, pk); });
    group(K, () => { ball(34, 27, 17, 14, [d, m, l, l]); ell(34, 33, 11, 8, cr); ell(34, 29, 6, 4, cr); });
  });
  function paint(t) {
    const u = t % 24, hop = u < 12 ? Math.round(Math.sin(u / 12 * Math.PI) * 3) : 0, hy = -hop + (u >= 12 && u < 15 ? 1 : 0);
    stamp(tail, 0, -hop);
    stamp(body, 0, -hop);
    stamp(head, 0, hy);
    for (const x of [25, 40]) {
      if (t >= 38 && t < 42) { rect(x, 25 + hy, 3, 1, K); px(x - 1, 26 + hy, K); px(x + 3, 26 + hy, K); }
      else { rect(x, 23 + hy, 3, 4, K); rect(x, 23 + hy, 1, 2, wh); }
    }
    rect(32, 29 + hy, 5, 2, K); px(34, 31 + hy, K);
    ell(34, 34 + hy, 6, 4, (x, y) => y >= 34 + hy ? K : 0);
    ell(34, 37 + hy, 3, 1, tg);
    px(27, 32 + hy, K); px(28, 33 + hy, K); px(41, 32 + hy, K); px(40, 33 + hy, K);
    rect(20, 31 + hy, 4, 2, pk); rect(45, 31 + hy, 4, 2, pk);
    group(K, () => { ell(29, 46 - hop, 3, 3, m); ell(39, 46 - hop, 3, 3, m); });
    px(30, 48 - hop, K); px(38, 48 - hop, K);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quokka_smile_16bit;
},
function(){
const baked_apple_cinnamon_16bit = (() => {
  // 焼き林檎のバニラ添え　12fps・48コマ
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
  const ball = (cx, cy, rx, ry, cols) => ell(cx, cy, rx, ry, ramp(cols, lit(cx, cy, rx, ry)));

  const K = C("#2b1220"), A = pal("6d0f1e a31c2a cf2e2e ec5634 ff8c50"), top = C("#8a2c14"), topD = C("#551808"), spot = C("#8f2118");
  const van = C("#fff4d2"), vanS = C("#e6c784"), wh = C("#ffffff"), cin = C("#a9602a"), cinH = C("#d99050"), cinD = C("#6b3412");
  const plate = C("#e8eefc"), plateS = C("#a7b6da"), shine = C("#ffd6ae"), st = C("#ffffff"), stE = C("#8c9fd0"), sauce = C("#e39a2e");
  const base = layer(() => {
    ell(34, 55, 26, 8, plateS); ell(34, 54, 25, 7, plate); ell(34, 55, 18, 4, plateS);
    ell(18, 56, 3, 1, sauce); ell(49, 58, 4, 1, sauce);
  }, K);
  const apple = layer(() => {
    ball(26, 41, 12, 15, A); ball(42, 41, 12, 15, A); ball(34, 42, 15, 15, A);
    for (let i = 0; i < 46; i++) {
      const x = 16 + (hash(i, 1) * 36 | 0), y = 36 + (hash(i, 2) * 19 | 0);
      px(x, y, T[y * S + x] ? spot : 0);
    }
    ell(34, 30, 14, 4, top); ell(34, 30, 10, 2, topD);
    curve([18,41],[18,33],[25,31], 2, 2, shine); rect(18, 44, 2, 3, shine); px(19, 34, wh);
  }, K);
  const stick = layer(() => {
    line(37, 27, 51, 12, 5, cin); line(36, 26, 49, 12, 2, cinH); line(40, 28, 53, 15, 1, cinD);
    ell(51, 12, 2, 2, cinH); ring(51, 12, 1, 1, 0, 1, cinD);
  }, K);
  function paint(t) {
    const drip = Math.round(1.5 + 1.5 * Math.sin(t * Math.PI / 24));
    stamp(base);
    stamp(apple);
    stamp(stick);
    group(K, () => {
      ell(33, 29, 12, 3, van);
      ell(32, 24, 9, 8, ramp([vanS, van, van, wh], lit(32, 24, 10, 9)));
      rect(23, 29, 4, 6 + drip, van); ell(24.5, 35 + drip, 2, 2, van);
      rect(38, 29, 3, 4 + (3 - drip), van); ell(39, 33 + (3 - drip), 1.5, 2, van);
      curve([25,24],[32,20],[39,25], 1, 1, vanS); curve([27,28],[34,25],[40,28], 1, 1, vanS);
    });
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24 + 12) % 48) / 48, y = 23 - u * 9, len = 3 + 7 * Math.sin(u * Math.PI), x = i ? 20 : 13;
      group(stE, () => {
        for (let j = 0; j < len; j++) rect(x + Math.round(2.5 * Math.sin(j * 0.6 - t * Math.PI / 12 + i * 2)), Math.round(y - j + i * 2), 2, 1, st);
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
return baked_apple_cinnamon_16bit;
},
function(){
const braided_beard_16bit = (() => {
  // 三つ編みひげ　12fps・48コマ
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

  const K = C("#3a1c10"), H = pal("8a4a12 c4781a eaa82c ffd254 fff0a0"), skin = C("#f2b98e"), skinS = C("#cc8a62"), lip = C("#b4483c");
  const G = pal("7a4a06 d9940f ffd93a fffbd0");
  const face = layer(() => {
    ell(34, 19, 18, 13, skin);
    ell(22, 17, 4, 2, C("#f0967c")); ell(46, 17, 4, 2, C("#f0967c"));
    ell(34, 14, 6, 6, skinS); ell(33, 13, 5, 5, skin); px(31, 11, C("#ffdcc0")); px(32, 11, C("#ffdcc0"));
    px(31, 18, K); px(36, 18, K);
  }, K);
  const mass = layer(() => {
    poly([[14,19],[54,19],[54,29],[48,39],[41,36],[34,42],[27,36],[20,39],[14,29]], H[2]);
    for (let i = 0; i < 11; i++) {
      const x = 17 + i * 3.4;
      curve([x, 23],[x + (34 - x) * 0.1 - 2, 30],[x + (34 - x) * 0.25, 37], 1, 1, i % 2 ? H[1] : H[3]);
    }
  }, K);
  const stache = layer(() => {
    curve([33,21],[22,16],[10,29], 8, 2, H[3]); curve([35,21],[46,16],[58,29], 8, 2, H[3]);
    curve([32,23],[21,21],[11,29], 3, 1, H[2]); curve([36,23],[47,21],[57,29], 3, 1, H[2]);
    curve([31,19],[23,17],[17,22], 1, 1, H[4]); curve([37,19],[45,17],[51,22], 1, 1, H[4]);
  }, K);
  function braid(x, y, n, lean, sway) {
    const off = i => Math.round(lean * i + sway * (i / n) * (i / n));
    const ex = x + off(n), ey = y + n * 4;
    group(K, () => {
      poly([[ex - 3, ey + 2],[ex + 4, ey + 2],[ex + 6 + sway, ey + 10],[ex + 2 + sway, ey + 8],[ex + sway, ey + 11],[ex - 2 + sway, ey + 8],[ex - 5 + sway, ey + 10]], H[2]);
      line(ex, ey + 3, ex + sway, ey + 9, 1, H[3]); line(ex - 1, ey + 3, ex - 3 + sway, ey + 9, 1, H[1]);
    });
    for (let i = n - 1; i >= 0; i--) {
      const s = i % 2 ? 1 : -1, cx = x + off(i), cy = y + i * 4;
      group(K, () => {
        ell(cx + s, cy + 1, 4, 3, H[2]);
        line(cx - s * 2, cy + 3, cx + s * 3, cy, 1, H[3]);
        px(cx + s * 2, cy, H[4]); line(cx - s * 2, cy + 1, cx - s, cy + 3, 1, H[1]);
      });
    }
    group(K, () => { rect(ex - 4, ey - 1, 9, 4, G[2]); rect(ex - 4, ey - 1, 9, 1, G[3]); rect(ex - 4, ey + 2, 9, 1, G[1]); rect(ex + 3, ey - 1, 2, 4, G[1]); px(ex - 2, ey, G[3]); });
  }
  function paint(t) {
    const s = 3.5 * Math.sin(t * Math.PI / 24);
    const s2 = 3 * Math.sin(t * Math.PI / 24 - 0.9);
    stamp(face);
    braid(21, 34, 3, -0.8, Math.round(s2));
    braid(47, 34, 3, 0.8, Math.round(s2));
    stamp(mass);
    braid(34, 37, 4, 0, Math.round(s));
    rect(30, 24, 9, 2, lip);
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
return braided_beard_16bit;
},
function(){
const cold_compress_pack_16bit = (() => {
  // 保冷ジェルパック　12fps・48コマ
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

  const K = C("#1e3a66"), pl = C("#d8efff"), plS = C("#8fc4ee"), gel = pal("2a7fc8 3f9ee0 62c2f4 9adcff e4f8ff"), wh = C("#ffffff");
  const mist = C("#f4fbff"), mistE = C("#6fa6e0");
  const pack = layer(() => {
    poly([[13,20],[55,20],[58,23],[58,60],[55,63],[13,63],[10,60],[10,23]], pl);
    for (let x = 14; x < 55; x += 3) { rect(x, 21, 1, 4, plS); rect(x, 58, 1, 4, plS); }
    poly([[16,26],[52,26],[55,29],[55,54],[52,57],[16,57],[13,54],[13,29]], gel[1]);
    rect(15, 54, 39, 2, gel[0]); rect(11, 26, 1, 32, wh);
  }, K);
  function paint(t) {
    stamp(pack);
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 6; i++) {
        const x = 17 + i * 7 + (j % 2 ? 2 : -1), y = 30 + j * 7 + Math.round(Math.sin(t * Math.PI / 12 + i * 1.7 + j));
        if (x > 53) continue;
        ball(x, y, 3, 3, [gel[0], gel[2], gel[3]]);
        px(x - 1, y - 1, gel[4]);
      }
    }
    const c = 40 + (t % 48) * 3;
    for (let y = 27; y < 57; y++) for (let k = 0; k < 3; k++) {
      const x = c - y + k + (k === 2 ? 3 : 0);
      if (x > 14 && x < 54) px(x, y, k === 2 ? gel[3] : gel[4]);
    }
    [[19,31,0],[47,49,16],[46,33,30],[22,51,40]].forEach(([x, y, d]) => {
      const u = (t + d) % 24;
      const r = u < 12 ? Math.round(3 * Math.sin(u / 12 * Math.PI)) : 1;
      star(x, y, Math.max(1, r), wh, gel[0]);
    });
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48, x = 17 + i * 11 + Math.round(3 * Math.sin(u * 6.28 + i)), y = 16 - u * 8, r = 4.5 * (1 - u) + 1.5;
      group(mistE, () => { ell(x, y, r, r * 0.75, mist); ell(x + r, y + 1, r * 0.7, r * 0.55, mist); ell(x - r * 0.9, y + 1, r * 0.55, r * 0.45, mist); });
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
return cold_compress_pack_16bit;
},
function(){
const electric_ice_crusher_16bit = (() => {
  // 電動クラッシュ氷機　12fps・48コマ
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const K = C("#1d2a4c"), B = pal("2f7fb4 48a8d8 72caee bdeeff"), gl = C("#e4f8ff"), glS = C("#a9d6ee");
  const red = C("#ee4458"), redH = C("#ffb0b0"), steel = C("#8f9cb8"), steelH = C("#eef4ff"), dk = C("#2b3d66");
  const ice = C("#d2f4ff"), iceS = C("#6cc4ea"), wh = C("#ffffff");
  const base = layer(() => {
    group(K, () => { rect(10, 56, 48, 7, B[1]); rect(10, 56, 48, 2, B[3]); rect(10, 61, 48, 2, B[0]); });
    group(K, () => { rect(46, 36, 11, 20, B[1]); rect(47, 36, 2, 20, B[2]); rect(54, 36, 3, 20, B[0]); });
  });
  const head = layer(() => {
    group(K, () => {
      poly([[16,12],[43,12],[40,23],[19,23]], gl);
      poly([[37,12],[43,12],[40,23],[35,23]], glS);
      rect(14, 10, 31, 3, B[3]);
    });
    group(K, () => {
      poly([[15,23],[50,23],[57,28],[57,38],[12,38],[12,26]], B[2]);
      rect(12, 34, 45, 4, B[1]); rect(16, 25, 18, 2, B[3]); rect(52, 30, 5, 8, B[0]);
    });
    group(K, () => { rect(23, 38, 12, 3, dk); });
    ell(29, 30, 7, 7, K); ell(29, 30, 6, 6, dk);
    ell(46, 30, 4, 4, K); ell(46, 30, 3, 3, red); px(45, 29, redH); px(44, 29, redH);
  });
  const cubeAt = (x, y) => group(K, () => { rect(x, y, 7, 7, ice); rect(x, y, 7, 2, wh); rect(x + 5, y + 2, 2, 5, iceS); px(x + 2, y + 4, wh); });
  function paint(t) {
    const sh = [0, 1, 0, -1][t % 4], c = t % 24, h = 3 + Math.floor((t % 48) / 48 * 8);
    stamp(base);
    stamp(head, sh, 0);
    cubeAt(19 + sh, 16); cubeAt(33 + sh, 15);
    if (c < 12) cubeAt(25 + sh, 4 + c);
    rect(14 + sh, 10, 31, 2, B[3]);
    const a = t * Math.PI / 8;
    for (let k = 0; k < 2; k++) {
      const x = Math.cos(a + k * Math.PI / 2) * 5, y = Math.sin(a + k * Math.PI / 2) * 5;
      line(29 + sh - x, 30 - y, 29 + sh + x, 30 + y, 1, k ? steel : steelH);
    }
    rect(28 + sh, 29, 3, 3, steelH);
    for (let x = 17; x <= 41; x++) {
      const hh = Math.round(h * (1 - Math.pow((x - 29) / 15, 2)) + hash(x, 3) * 2);
      for (let y = 56 - hh; y < 56; y++) px(x, y, [ice, wh, iceS, ice][hash(x, y) * 4 | 0]);
      px(x, 56 - hh - 1, iceS);
    }
    for (let i = 0; i < 6; i++) {
      const u = ((t * 2 + i * 5) % 14) / 14;
      rect(25 + (i * 5) % 9, Math.round(41 + u * (13 - h)), 2, 2, i % 2 ? iceS : ice);
    }
    group(K, () => { rect(14, 43, 2, 13, glS); rect(43, 43, 2, 13, glS); rect(13, 42, 4, 2, gl); rect(42, 42, 4, 2, gl); });
    rect(18, 47, 1, 7, wh);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return electric_ice_crusher_16bit;
},
function(){
const table_curling_16bit = (() => {
  // 卓上ミニカーリング　12fps・60コマ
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

  const K = C("#2e1a18"), wood = C("#e3aa62"), woodH = C("#f7cc88"), woodL = C("#c98a48"), side = C("#9a5a2c"), sideD = C("#713c1c");
  const blue = C("#2f74e0"), blueD = C("#1d4a9c"), wh = C("#ffffff"), red = C("#e83044"), redD = C("#a01430"), redH = C("#ff8a90");
  const gray = C("#cfd6ea"), trail = C("#8fc4ff"), gold = C("#ffd83a"), goldD = C("#b4740c");
  const lane = layer(() => {
    poly([[4,43],[20,57],[20,61],[4,47]], sideD);
    poly([[20,57],[62,19],[62,23],[20,61]], side);
    poly([[4,43],[47,4],[62,19],[20,57]], wood);
    for (const [k, c] of [[0.25, woodL],[0.5, woodH],[0.75, woodL]]) {
      const x = 4 + 16 * k, y = 43 + 15 * k;
      line(x + 4, y - 4, x + 40, y - 37, 1, c);
    }
    line(5, 43, 47, 5, 2, woodH); line(20, 56, 61, 19, 2, woodL);
    group(blueD, () => ell(46, 19, 10, 9, blue));
    ell(46, 19, 7, 6, wh); ell(46, 19, 4, 3, blue); ell(46, 19, 1, 1, red);
  }, K);
  function paint(t) {
    const tt = (t + 36) % 60;
    const e = tt < 30 ? 1 - Math.pow(1 - tt / 30, 3) : tt < 50 ? 1 : 1 - (tt - 50) / 10;
    const x = Math.round(17 + 29 * e), y = Math.round(46 - 27 * e);
    stamp(lane);
    if (tt > 1 && tt < 20) for (let i = 0; i < 3; i++) line(x - 9 - i, y + 3 + i * 3, x - 4 - i, y - 2 + i * 3, 1, trail);
    group(K, () => {
      ell(x, y + 2, 7, 5, redD);
      ell(x, y - 1, 7, 5, red);
      ell(x - 3, y - 3, 2, 1, redH);
    });
    group(K, () => { curve([x - 3, y - 2],[x - 1, y - 9],[x + 4, y - 5], 2, 2, gray); });
    px(x - 1, y - 6, wh);
    if (tt >= 30 && tt < 46) {
      const r = Math.round(6 * Math.sin((tt - 30) / 16 * Math.PI));
      star(x + 9, y - 9, r, wh, goldD);
      star(x - 11, y + 4, r - 2, gold, goldD);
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
return table_curling_16bit;
},
function(){
const clip_dispenser_16bit = (() => {
  // 磁石のクリップ入れ　12fps・48コマ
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

  const K = C("#251728"), navy = C("#3d4a78"), navyH = C("#6676ac"), navyD = C("#283056"), glass = C("#dcf3ff"), glassS = C("#a6d8f2"), glassD = C("#72b4da"), wh = C("#ffffff");
  const cap = C("#7c8098"), capH = C("#c6cade");
  const cols = pal("ee3b50 ffc927 2f86e8 38b860 ff72b0 9a5ce0 ff8a1e");
  const clipShape = [[-2,1],[4,1],[6,-1],[4,-3],[-5,-3],[-7,0],[-5,3],[5,3]];
  function clip(cx, cy, a, c) {
    const cs = Math.cos(a), sn = Math.sin(a);
    const p = clipShape.map(([u, v]) => [Math.round(cx + u * cs - v * sn), Math.round(cy + u * sn + v * cs)]);
    group(K, () => { for (let i = 1; i < p.length; i++) line(p[i-1][0], p[i-1][1], p[i][0], p[i][1], 1, c); });
  }
  const jar = layer(() => {
    group(K, () => { ell(34, 57, 18, 6, navyD); rect(16, 53, 37, 4, navyD); ell(34, 53, 18, 6, navy); ell(34, 52, 14, 4, navyH); });
    group(K, () => {
      ell(34, 40, 19, 17, (x, y) => {
        if (y > 52) return 0;
        const d = Math.hypot((x - 34) / 19.4, (y - 40) / 17.4);
        return d > 0.9 ? glassD : d > 0.72 ? glassS : glass;
      });
    });
    clip(26, 48, 0.3, cols[2]); clip(40, 49, -0.4, cols[0]); clip(33, 44, 1.9, cols[3]);
    curve([20,42],[19,31],[28,26], 2, 2, wh); rect(20, 45, 2, 3, wh); curve([45,48],[50,44],[50,38], 1, 1, wh);
    group(K, () => { ell(34, 25, 10, 3, cap); rect(24, 22, 21, 3, cap); ell(34, 22, 10, 3, capH); });
  });
  function paint(t) {
    stamp(jar);
    const list = [[24,19,-0.7,0],[33,12,1.35,1],[44,14,0.5,2],[47,21,-0.9,3],[27,15,0.45,4],[39,18,-1.45,5],[35,21,0.1,6]];
    list.forEach(([x, y, a, c], i) => {
      const s = Math.sin(t * Math.PI / 8 + i * 1.9) * Math.max(0.25, Math.sin(t * Math.PI / 48 + 0.6));
      clip(x + Math.round(s), y, a + 0.28 * s, cols[c]);
    });
    star(52, 9, Math.round(3 * Math.max(0, Math.sin(t * Math.PI / 12))), wh, cap);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clip_dispenser_16bit;
}
]);
