window.pixelBatch("6171-8bit",[
function(){
const brass_armillary_ornament_8bit = (() => {
  // 卓上の小さな天球飾り　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 22;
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

  const K = C("#2e1a10");
  const g0 = C("#b57a14"), g1 = C("#f0b830"), g2 = C("#ffe478"), wd = C("#7a3e22"), bl = C("#3a7ce0"), bh = C("#b4e0ff"), grn = C("#4cb860");
  const metal = (x, y) => (x - 11) + (y - 9) < -3 ? g2 : (x - 11) + (y - 9) > 4 ? g0 : g1;
  function paint(t) {
    const a = t * Math.PI / 24;
    group(K, () => { rect(6, 19, 11, 1, wd); rect(8, 18, 7, 1, g0); rect(10, 16, 3, 2, g1); });
    group(K, () => ring(11, 9, 7, 7, 0, 1, metal));
    const rx = Math.max(0.5, 5 * Math.abs(Math.cos(a + 0.6)));
    ring(11, 9, rx, 5, 0.45, 1, g0, -1);
    group(K, () => { rect(9, 8, 5, 3, bl); rect(10, 7, 3, 5, bl); px(10, 8, bh); px(11, 8, bh); px(10, 9, grn); px(12, 10, grn); });
    ring(11, 9, rx, 5, 0.45, 1, g2, 1);
    ring(11, 9, 7, 2.4, -0.15, 1, g1, 1);
    px(11, 1, g2); px(t % 24 < 12 ? 6 : 16, t % 24 < 12 ? 5 : 13, C("#ffffff"));
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brass_armillary_ornament_8bit;
},
function(){
const frame_drum_bendir_8bit = (() => {
  // 丸枠のフレームドラム　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 22;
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

  const K = C("#2c1408");
  const wd = C("#a4622a"), wl = C("#e09a52"), wk = C("#6a3618"), sk = C("#f4e0b6"), sh = C("#dcc090"), wave = C("#b07a48"), Y = C("#ffd420"), W = C("#ffffff");
  const drum = layer(() => {
    ell(11, 11, 8, 8, wk);
    ell(10.5, 10, 8, 8, wd);
    ring(10.5, 10, 7.5, 7.5, 0, 1, (x, y) => x + y < 20 ? wl : 0);
    ell(10.5, 10, 6, 6, (x, y) => x + y > 25 ? sh : sk);
    px(16, 16, K);
  }, K);
  function paint(t) {
    const tt = (t + 8) % 24;
    stamp(drum);
    if (tt === 1) ring(10.5, 10, 7, 7, 0, 1, W);
    for (let k = 0; k < 2; k++) {
      const r = (tt - k * 5) * 0.55 + 1;
      if (tt - k * 5 >= 0 && r < 6) ring(10.5, 10.5, r, r, 0, 1, wave);
    }
    if (tt < 4) { rect(8, 10, 6, 1, Y); rect(10, 8, 1, 6, Y); rect(10, 10, 2, 2, W); }
    if (tt < 6) { px(1, 4, wk); px(2, 5, wk); px(20, 4, wk); px(19, 5, wk); }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return frame_drum_bendir_8bit;
},
function(){
const pine_bark_slab_8bit = (() => {
  // 香り立つ松の樹皮片　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 22;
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
  function map(rows, x, y, colors) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, colors[r[i]]);
    }
  }

  const K = C("#24100a");
  const col = { d: C("#3e1608"), m: C("#96421c"), l: C("#cc7032"), h: C("#eea45c"), s: C("#6c2c14") };
  const R1 = C("#f49a0c"), R2 = C("#ffd040"), W = C("#fffbe0");
  const bark = ["....hhh..hhh....",".hhhllldhlllhh..",".llmmsddmmmssds.","hdmssdhhdssdddss",".dddlllddhhhdlms","hlldmmmsdlmmmds.","lmmsddddhdmssdds","dddhhhdlllddhhss",".hlllmdmmmsdlms.",".lmmssdssdddmss.","..ssdhhhdhhhdd..","....dsssdsss...."];
  function paint(t) {
    const u = (t % 48) / 48, g = u < 0.75 ? u / 0.75 : 1 - (u - 0.75) * 4;
    const by = 12 + Math.round(g * 2);
    group(K, () => map(bark, 3, 5, col));
    group(C("#6a2800"), () => {
      rect(8, 6, 4, 2, R2); rect(10, 8, 1, by - 8, R2);
      rect(9, by, 3, 3, R1); px(10, by - 1, R1); px(10, by + 3, R1);
    });
    px(9, 6, W); px(9, by, W); px(10, 8 + (t % 24) * (by - 8) / 24, W);
    if (t % 24 < 10) { px(13, by + 1, W); px(14, by + 1, R2); px(12, by + 1, R2); px(13, by, R2); px(13, by + 2, R2); }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pine_bark_slab_8bit;
},
function(){
const brass_shoe_horn_long_8bit = (() => {
  // 真鍮の長柄靴べら　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 22;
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

  const K = C("#2e1a08");
  const B0 = C("#a8720f"), B1 = C("#ffc634"), B2 = C("#ffe98a"), W = C("#ffffff"), L = C("#8a4a26");
  function paint(t) {
    const sw = Math.round(Math.sin(t * Math.PI / 24)), s2 = Math.round(Math.sin(t * Math.PI / 24 - 1.1));
    group(K, () => { line(15, 3, 17 + s2, 5, 1, L); line(17 + s2, 5, 17 + s2, 10, 1, L); line(17 + s2, 10, 14, 6, 1, L); });
    const tip = 5 - Math.max(0, sw);
    group(K, () => {
      line(13, 5, 10, 10, 2, B1); line(10, 10, 8, 13, 2, B1);
      poly([[8,11],[11,14],[9,18],[tip + 1,19],[tip - 1,16],[5,13]], B1);
      rect(tip, 15, 4, 3, B1);
      line(8, 13, tip + 1, 17, 1, B2); line(10, 14, 8, 17, 1, B0);
      line(14, 6, 11, 11, 1, B0);
    });
    group(K, () => { rect(12, 3, 4, 3, B1); rect(13, 2, 2, 5, B1); rect(13, 4, 2, 1, K); px(12, 3, B2); });
    const h = (t + 14) % 48;
    if (h < 36) { const u = h / 36, x = Math.round(13 - 8 * u), y = Math.round(6 + 10 * u); rect(x, y, 2, 1, W); px(x + 1, y - 1, B2); }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brass_shoe_horn_long_8bit;
},
function(){
const crimson_slash_cross_8bit = (() => {
  // 交差する紅蓮のX斬撃　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 22;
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
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

  const K = C("#3a0414"), r = C("#d0102c"), o = C("#ff6a1a"), y = C("#ffd040"), W = C("#ffffff");
  function slash(x0, y0, x1, y1, p, fat) {
    if (p <= 0) return;
    group(K, () => {
      const n = Math.round(24 * p);
      for (let i = 0; i <= n; i++) {
        const u = i / 24, x = x0 + (x1 - x0) * u, yy = y0 + (y1 - y0) * u, m = Math.sin(u * Math.PI);
        if (fat && m > 0.7) { rect(Math.round(x) - 1, Math.round(yy), 3, 1, r); rect(Math.round(x), Math.round(yy) - 1, 1, 3, r); }
        px(x, yy, m > 0.75 ? y : m > 0.35 ? o : r);
        if (m > 0.55) px(x + 1, yy, r);
      }
    });
  }
  function paint(t) {
    const tt = (t + 10) % 24;
    slash(3, 3, 18, 18, Math.min(1, (tt + 1) / 5), tt < 17);
    slash(18, 3, 3, 18, clamp((tt - 2) / 5), tt < 17);
    const age = (tt + 18) % 24;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, d = Math.min(8.5, 2.5 + age * 0.55);
      if (age > 18 && i % 2) continue;
      px(10.5 + d * Math.cos(a), 10.5 + d * Math.sin(a), age < 8 ? y : o);
    }
    if (tt >= 4) { rect(9, 10, 4, 2, W); rect(10, 9, 2, 4, W); if (tt < 14) { px(8, 10, y); px(13, 11, y); px(10, 8, y); px(11, 13, y); } }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return crimson_slash_cross_8bit;
},
function(){
const cargo_airship_8bit = (() => {
// Pixel Grove s4 6176-6200　#6176 荷室付きの貨物飛行船　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) {
    lo = Math.min(lo, p[1]);
    hi = Math.max(hi, p[1]);
  }
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
}
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + x - y, OY + (x + y) / 2 - z];
}
function top3(x, y, z, w, d, c) {
  poly([at(x, y, z), at(x + w, y, z), at(x + w, y + d, z), at(x, y + d, z)], c);
}
function left3(x, y, z, w, h, c) {
  poly([at(x, y, z + h), at(x + w, y, z + h), at(x + w, y, z), at(x, y, z)], c);
}
function right3(x, y, z, d, h, c) {
  poly([at(x, y, z + h), at(x, y + d, z + h), at(x, y + d, z), at(x, y, z)], c);
}
// (x,y,z) を奥の角にした直方体。cs = [上面, 左面, 右面]
function box(x, y, z, w, d, h, cs, oc = K, hl) {
  part(oc, () => {
    left3(x, y + d, z, w, h, cs[1]);
    right3(x + w, y, z, d, h, cs[2]);
    top3(x, y, z + h, w, d, cs[0]);
    if (hl) {
      const a = at(x, y + d, z + h), b = at(x + w, y + d, z + h), c = at(x + w, y, z + h);
      line(a[0] + 1, a[1], b[0], b[1], hl);
      line(b[0], b[1], c[0] - 1, c[1], hl);
      const e = at(x + w, y + d, z);
      line(b[0], b[1] + 1, e[0], e[1] - 1, hl);
    }
  });
}

const paint = (() => {
const P = { a: "#4a4668", w: "#ffffff", s: "#b8c4dc", d: "#8290b0", r: "#e0484c", O: "#f48a2c", o: "#b85a20", B: "#48b0e0", g: "#f4c84a", c: "#6a6484" };
const hull = [
  "......aaaaaaa.....",
  "r...aawwwwwwsaa...",
  "rr.awwwwwssssssa..",
  "rrrasssssssssssda.",
  "rrrarrrrrrrrrrrra.",
  "rr.addssssssssda..",
  "r...aadddddddaa...",
  "......aaaaaaa....."
];
const box = [
  "c.........c",
  "OOOOOOOOOOO",
  "OoOoBBBoOoO",
  "OoOoBBBoOoO",
  "ooooooooooo"
];
return f => {
  const t = f % 24, dy = t < 12 ? 0 : 1;
  grid(hull, 2, 3 + dy, P);
  grid(box, 6, 11 + dy, P);
  for (const x of [3, 18]) {
    px(x, 12 + dy, P.g);
    px(x, 11 + dy, P.c);
    if (f % 4 < 2) { px(x, 13 + dy, P.a); px(x, 14 + dy, P.a); }
    else { px(x - 1, 12 + dy, P.a); px(x + 1, 12 + dy, P.a); }
  }
};
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return cargo_airship_8bit;
},
function(){
const weather_forecast_dial_8bit = (() => {
// Pixel Grove s4 6176-6200　#6177 ゲーム内天気予報盤　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function spark(x, y, r, c, core) {
  x = Math.round(x);
  y = Math.round(y);
  for (let i = -r; i <= r; i++) {
    px(x + i, y, c);
    px(x, y + i, c);
  }
  if (r > 2) {
    px(x - 1, y - 1, c);
    px(x + 1, y + 1, c);
    px(x + 1, y - 1, c);
    px(x - 1, y + 1, c);
  }
  if (core) px(x, y, core);
}
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const bg = [["#5cb4ec", "#a4e0ff"], ["#7488ac", "#a8bcdc"], ["#38589c", "#6490d8"], ["#2c2860", "#504898"]];
return f => {
  const t = f % 48, k = (t / 12) | 0, u = t % 12;
  const now = u < 3 ? (k + 3) % 4 : k;
  oval(10.5, 10.5, 8.8, 8.8, "#4a2418");
  oval(10.5, 10.5, 8, 8, "#c4843c");
  oval(10.5, 10.5, 6.8, 6.8, (x, y) => {
    const a = x - 10.5, b = y - 10.5;
    const s = Math.abs(a) > Math.abs(b) ? (a > 0 ? 1 : 3) : (b > 0 ? 2 : 0);
    return bg[s][s === now ? 1 : 0];
  });
  grid([".y.", "yyy", ".y."], 9, 4, { y: "#ffe040" });
  grid([".w.", "www"], 14, 10, { w: "#ffffff" });
  grid(["b.b", ".b."], 9, 14 + (now === 2 ? t % 4 < 2 : 0), { b: "#9cdcff" });
  grid([".m", "m.", ".m"], 5, 9, { m: "#ffe98a" });
  let [dx, dy] = dirs[now];
  if (u >= 1 && u < 5) { const p = dirs[(k + 3) % 4], q = dirs[k]; dx = (p[0] + q[0]) * 0.7; dy = (p[1] + q[1]) * 0.7; }
  line(10.5, 10.5, 10.5 + dx * 3, 10.5 + dy * 3, "#ffb81c");
  grid(["gg", "gg"], 10, 10, { g: "#fff0a0" });
  if (u > 6 && u < 10) spark(10.5 + dirs[now][0] * 6 + Math.abs(dirs[now][1]) * 3, 10.5 + dirs[now][1] * 6 + Math.abs(dirs[now][0]) * 3, 1, "#ffffff");
};
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return weather_forecast_dial_8bit;
},
function(){
const desert_spice_stall_8bit = (() => {
// Pixel Grove s4 6176-6200　#6178 彩り香辛料の露店　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#4a2430", r: "#dc4440", w: "#fce6b8", p: "#8a4c28", h: "#c88040", R: "#c83038", Y: "#ffc828", O: "#f07c24", L: "#fff07a", l: "#f49c28" };
const top = [
  "..rrwwrrwwrrww..",
  ".rrrwwrrwwrrwww.",
  "rrrwwwrrrwwwrrrw"
];
const counter = [
  "p..............p",
  "p..R...YY...O..p",
  "p.RRR.YYYY.OOO.p",
  "pRRRRRYYYYOOOOOp",
  "hhhhhhhhhhhhhhhh",
  "pphppphppphppppp",
  "pppppppppppppppp",
  "kk............kk"
];
return f => {
  const t = f % 32;
  grid(top, 3, 3, P);
  for (let i = 0; i < 16; i++) {
    const stripe = ["r", "r", "r", "w", "w", "w"][i % 6];
    if ((i + (t / 4 | 0)) % 4 < 2) px(3 + i, 6, P[stripe]);
  }
  grid(counter, 3, 7, P);
  px(3, 6, P.p); px(18, 6, P.p);
  const sw = [0, 1, 1, 0, 0, -1, -1, 0][(t / 4) | 0];
  px(13 + (sw > 0), 6, P.k);
  grid(["kk", "Ll", "ll"], 13 + sw, 7, P);
  if (t % 8 < 4) px(13 + sw, 8, "#ffffff");
};
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return desert_spice_stall_8bit;
},
function(){
const clockwork_crossbow_8bit = (() => {
// Pixel Grove s4 6176-6200　#6179 ぜんまい連射の機械弩　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
// (cx,cy) 中心に回転して重ねる
function spin(s, cx, cy, a, dx = 0, dy = 0) {
  const co = Math.cos(a), si = Math.sin(a);
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (const X of [s.b[0] - cx, s.b[2] - cx]) {
    for (const Y of [s.b[1] - cy, s.b[3] - cy]) {
      const u = cx + X * co - Y * si + dx, v = cy + X * si + Y * co + dy;
      x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v);
    }
  }
  for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(N - 2, Math.ceil(y1)); y++) {
    for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(N - 2, Math.ceil(x1)); x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + X * co + Y * si), v = Math.round(cy - X * si + Y * co);
      if (u >= 0 && v >= 0 && u < N && v < N && s.d[v * N + u]) {
        g[y * N + x] = s.d[v * N + u];
        mark(x, y);
      }
    }
  }
}
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#3c1c20", w: "#b46830", d: "#7c3c24", g: "#f4bc34", G: "#fff098", a: "#a86c1c", s: "#7c86ac", r: "#e04850", c: "#48d0ff", C: "#c8f8ff" };
return f => {
  const t = (f + 24) % 36;
  const draw = t < 4 ? 0 : t < 31 ? ease(t, 4, 17) : 0;
  const nock = Math.round(13 - 7 * draw), tip = Math.round(13 - 2 * draw);
  line(tip, 3, nock, 10, P.s);
  line(tip, 17, nock, 11, P.s);
  trail([[tip, 3], [14, 4], [16, 7], [16, 10]], P.g);
  trail([[tip, 17], [14, 16], [16, 14], [16, 11]], P.a);
  px(tip, 3, P.G); px(tip, 17, P.G);
  rect(2, 10, 15, 2, P.w);
  rect(2, 12, 4, 2, P.d);
  rect(2, 9, 2, 1, P.w);
  rect(10, 11, 6, 1, P.d);
  const spin = (f % 8) < 4;
  grid(spin ? [".g.", "gkg", ".g."] : ["g.g", ".k.", "g.g"], 6, 11, P);
  grid(spin ? ["a.a", ".k.", "a.a"] : [".a.", "aka", ".a."], 9, 12, P);
  if (t >= 14 && t < 31) {
    const x0 = nock + (t < 19 ? -(19 - t) / 2 | 0 : 0);
    rect(x0, 10, 17 - x0, 1, P.s);
    px(x0, 9, P.r); px(x0, 11, P.r);
    grid(["C..", "cCc", "c.."], 17, 9, P);
    px(18, 10, "#ffffff");
    if (t % 4 < 2) { px(18, 7, P.c); px(19, 13, P.c); }
    else { px(19, 8, P.c); px(17, 13, P.c); }
  } else if (t >= 31) {
    const x = 16 + (t - 30) * 1;
    rect(x - 3, 10, 3, 1, P.c);
    px(x, 10, P.C);
  }
};
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return clockwork_crossbow_8bit;
},
function(){
const blooming_night_cactus_8bit = (() => {
// Pixel Grove s4 6176-6200　#6180 月夜に咲くサボテン花　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function spark(x, y, r, c, core) {
  x = Math.round(x);
  y = Math.round(y);
  for (let i = -r; i <= r; i++) {
    px(x + i, y, c);
    px(x, y + i, c);
  }
  if (r > 2) {
    px(x - 1, y - 1, c);
    px(x + 1, y + 1, c);
    px(x + 1, y - 1, c);
    px(x - 1, y + 1, c);
  }
  if (core) px(x, y, core);
}
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#10382c", g: "#34945a", l: "#74cc6c", d: "#1c6448", s: "#fff0b0", e: "#d8a460", E: "#a06c3c" };
const body = [
  "...kkkkkkkk...",
  "..klgdggdggk..",
  ".klggdggdggdk.",
  "klsgdgsgdggdsk",
  "klggdggdggsggk",
  "kggsdggdsgddgk",
  ".kggdggdggddk.",
  "..kkdddddkk..."
];
return f => {
  const t = f % 48;
  const o = t < 8 ? 0 : t < 14 ? 1 : t < 32 ? 2 : t < 40 ? 1 : 0;
  grid(body, 4, 10, P);
  grid(["..eeeeeeeeeeee..", ".EEEEEEEEEEEEEE."], 3, 18, P);
  const F = { w: "#ffffff", v: "#c8c0ec", y: "#ffd030", Y: "#fff6a0", m: "#8c7cb4" };
  const flower = [
    ["....ww....", "...wvvw...", "..wwyywv..", "..vwyywv..", "...vvvv..."],
    ["...w..w...", ".v.wwww.v.", ".wwwyYwww.", "..wwyywv..", "..vvvvvv.."],
    [".w..ww..w.", ".wwwwwwww.", "wwwyYYywww", ".vwwyywwv.", "vv.vvvv.vv"]
  ][o];
  grid(flower, 6, 6, F);
  grid([".yy", "y..", ".yy"], 16, 2, F);
  if (t % 16 < 8) spark(4, 4, t % 16 < 4 ? 1 : 0, "#ffe870");
  if (o === 2 && t % 8 < 4) { px(9, 7, "#fff6a0"); px(12, 7, "#fff6a0"); }
  else px(3, 11, "#ffe870");
};
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return blooming_night_cactus_8bit;
}
]);
