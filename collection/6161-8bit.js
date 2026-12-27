window.pixelBatch("6161-8bit",[
function(){
const vanity_stool_8bit = (() => {
  // 丸いドレッサー椅子　12fps・48コマ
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

  const K = C("#35142a");
  const col = { p: C("#e4569a"), l: C("#ff9cc4"), d: C("#8c2258"), w: C("#ffffff"), g: C("#ffc93c"), G: C("#b87c10"), y: C("#fff0a0") };
  const seat = ["...llllllllll...",".llllllllllllpp.","llllppppppppppp.","pppppppppppppppp","dppppppppppppppd",".ddddddddddddd..","..gggggggggggg.."];
  const legs = [".gg......gg.","gg...GG...gg","g....GG....g","gg.GGGGGG.gg",".g...GG...g.",".gg..GG..gg.","..g......g..",".yg......gy."];
  function paint(t) {
    group(K, () => map(legs, 5, 12, col));
    group(K, () => map(seat, 3, 5, col));
    const p = Math.min(1, t / 24), rot = Math.PI * p * p * (3 - 2 * p);
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3 + 0.25;
      px(10.5 + 4.6 * Math.cos(a), 7 + 1.4 * Math.sin(a), col.d);
      if (Math.sin(a) > 0.2) px(10.5 + 7 * Math.cos(a), 9, col.d);
    }
    if (t < 24) { const x = 4 + (t >> 1); px(x + 1, 6, col.w); px(x, 7, col.w); px(x - 1, 8, col.w); }
    if (t >= 20 && t < 32) { group(K, () => { px(17, 3, col.y); if (t < 28) { px(16, 3, col.y); px(18, 3, col.y); px(17, 2, col.y); px(17, 4, col.y); } }); }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vanity_stool_8bit;
},
function(){
const anemometer_cups_8bit = (() => {
  // 三杯式の風速計　12fps・48コマ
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

  const K = C("#252238");
  const S0 = C("#59627c"), S1 = C("#9aa6c2"), S2 = C("#d8e0f4"), W = C("#ffffff"), T0 = C("#3c9a9c"), face = C("#fdf7e8"), red = C("#e0324a");
  const stand = layer(() => {
    rect(10, 5, 2, 9, S1);
    ell(10.5, 15, 4, 4, T0); rect(9, 13, 4, 5, face); rect(8, 14, 6, 3, face);
    rect(6, 19, 10, 1, S0);
  }, K);
  function paint(t) {
    const list = [0, 1, 2].map(k => t * Math.PI / 12 + k * Math.PI * 2 / 3 + 0.35).sort((a, b) => Math.sin(a) - Math.sin(b));
    const cup = a => {
      const x = Math.round(10 + 6.6 * Math.cos(a)), y = Math.round(4 + 1.6 * Math.sin(a)), s = Math.sin(a);
      group(K, () => line(10, 5, x + (x < 10 ? 2 : 0), y + 1, 1, S1));
      group(K, () => {
        rect(x, y, 3, 3, S2); px(x, y, W);
        if (s > 0.55) rect(x + 2, y, 1, 3, S0);
        else if (s < -0.55) rect(x, y, 1, 3, S0);
        else if (Math.cos(a) < 0) px(x + 1, y + 1, S0);
        else px(x + 2, y + 2, S1);
      });
    };
    for (const a of list) if (Math.sin(a) < 0) cup(a);
    stamp(stand);
    for (const a of list) if (Math.sin(a) >= 0) cup(a);
    const n = -Math.PI / 2 + 0.9 * Math.sin(t * Math.PI / 24);
    line(11, 16, 11 + 2.4 * Math.cos(n), 16 + 2.4 * Math.sin(n), 1, red);
    px(11, 16, K);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return anemometer_cups_8bit;
},
function(){
const network_rack_switch_8bit = (() => {
  // 光るネットワークスイッチ　12fps・48コマ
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const K = C("#14141f");
  const front = C("#565c74"), top = C("#8c92aa"), side = C("#32364a"), dk = C("#12131e"), g = C("#52ff82"), gd = C("#1f6a3c"), o = C("#ffb228"), od = C("#7a5218");
  const Bc = C("#2f86f0"), Yc = C("#f4bc1c"), Rc = C("#ee3b50");
  const chassis = layer(() => {
    poly([[2,7],[5,4],[19,4],[17,7]], top);
    rect(2, 7, 16, 8, front);
    poly([[18,7],[19,5],[19,13],[18,15]], side);
    for (let i = 0; i < 5; i++) { rect(3 + i * 3, 9, 2, 2, dk); rect(3 + i * 3, 12, 2, 2, dk); }
  }, K);
  function paint(t) {
    stamp(chassis);
    const f = t / 3 | 0;
    for (let i = 0; i < 5; i++) {
      const a = f === 0 ? i % 2 === 0 : hash(i, f) < 0.6;
      const b = f === 0 ? i % 2 === 1 : hash(i + 9, f) < 0.5;
      px(3 + i * 3, 8, a ? g : gd); px(4 + i * 3, 8, b ? o : od);
    }
    const s = Math.round(Math.sin(t * Math.PI / 24));
    for (const [x, c, ex] of [[3, Bc, 4], [9, Yc, 9], [15, Rc, 16]]) {
      group(K, () => { rect(x, 12, 2, 3, c); line(x, 14, ex + s, 17, 2, c); line(ex + s, 17, ex + s + (x === 3 ? -1 : 1), 19, 1, c); });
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
return network_rack_switch_8bit;
},
function(){
const storm_drain_basin_8bit = (() => {
  // 雨水の集水ます　12fps・24コマ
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

  const K = C("#1c1c2c");
  const curb = C("#c8c8d4"), road = C("#5e6278"), iron = C("#b4bcd4"), hole = C("#12162a"), conc = C("#8e8890"), wa = C("#1f6aa0"), wh = C("#6cd0ff"), drop = C("#4ea8f0"), W = C("#e4f6ff");
  const scene = layer(() => {
    rect(3, 7, 16, 2, curb);
    poly([[3,9],[19,9],[20,15],[2,15]], road);
    rect(3, 14, 16, 6, conc);
    rect(5, 15, 12, 5, hole);
    poly([[6,10],[17,10],[18,14],[5,14]], iron);
    for (let x = 7; x < 17; x += 3) { rect(x, 11, 2, 3, hole); }
  }, K);
  function paint(t) {
    stamp(scene);
    for (let x = 5; x < 17; x++) { const s = 18 + ((x + (t >> 1)) % 4 < 2 ? 0 : 1); rect(x, s, 1, 20 - s, wa); px(x, s, wh); }
    for (const [x, o] of [[8, 0], [13, 3]]) for (let y = 14; y < 18; y++) if (((y - t + o) % 4 + 4) % 4 < 2) px(x, y, wh);
    [[4, 0], [9, 7], [14, 3], [17, 10]].forEach(([x, o]) => {
      const u = ((t + o) % 12) / 12;
      if (u < 0.8) { const y = Math.round(2 + u * 10); group(C("#1c5aa0"), () => { px(x, y, W); px(x, y + 1, drop); }); }
      else { px(x - 1, 11, W); px(x + 1, 11, W); }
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
return storm_drain_basin_8bit;
},
function(){
const lavender_windmill_8bit = (() => {
  // ラベンダー畑と風車　12fps・48コマ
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

  const K = C("#2a2040");
  const sky = C("#8fd0ff"), sky2 = C("#c6ecff"), W = C("#ffffff"), hill = C("#7fbe64"), p1 = C("#6c42a8"), p2 = C("#9a66d6"), p3 = C("#d4a8fa"), leaf = C("#4f8a44");
  const wall = C("#f6f2e8"), wallS = C("#c4bcb0"), roof = C("#b0503c"), wd = C("#6e4a30"), sail = C("#fff4d8");
  const scene = layer(() => {
    rect(3, 2, 16, 9, sky); rect(2, 3, 18, 8, sky); rect(2, 9, 18, 3, sky2);
    rect(3, 4, 3, 1, W); rect(16, 3, 3, 1, W);
    rect(2, 12, 18, 2, hill);
    rect(2, 14, 18, 5, p2); rect(3, 19, 16, 1, p2);
    for (const [a, b] of [[10, 3], [10, 8], [11, 13], [11, 18]]) line(a, 14, b, 19, 1, p1);
    rect(9, 9, 5, 7, wall); rect(12, 9, 2, 7, wallS); rect(10, 13, 2, 3, wd);
    poly([[8,10],[11,5],[14,10]], roof);
  }, K);
  function paint(t) {
    stamp(scene);
    const a = t * Math.PI / 48 + 0.5;
    for (let k = 0; k < 4; k++) {
      const c = Math.cos(a + k * Math.PI / 2), s = Math.sin(a + k * Math.PI / 2);
      line(11, 8, 11 + c * 6, 8 + s * 6, 1, wd);
      line(11 + c * 2 - s, 8 + s * 2 + c, 11 + c * 5.5 - s, 8 + s * 5.5 + c, 1, sail);
    }
    px(11, 8, K);
    for (let i = 0; i < 8; i++) {
      const x = 3 + i * 2 + (i > 3 ? 1 : 0), y = 18 - (i % 2), s = (t + i * 6) % 24 < 12 ? 0 : 1;
      px(x, y, leaf); px(x, y - 1, p3); px(x + s, y - 2, p3);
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
return lavender_windmill_8bit;
},
function(){
const mossy_stepping_stones_8bit = (() => {
  // 苔むす飛び石の浅瀬　12fps・48コマ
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
  function map(rows, x, y, colors) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, colors[r[i]]);
    }
  }

  const K = C("#1c2c40");
  const sand = C("#c8ae7c"), w0 = C("#3490cc"), w1 = C("#5cbce8"), w2 = C("#b8ecfc"), W = C("#ffffff");
  const col = { r: C("#7c8298"), l: C("#b4bacc"), d: C("#4a5066"), g: C("#58a83c"), h: C("#a0d858") };
  const pond = layer(() => {
    ell(10.5, 11.5, 8.5, 7.5, sand);
    ell(10.5, 11.5, 7.5, 6.5, w0);
    ell(10, 11, 6, 5, w1);
  }, K);
  const big = [".hhg..","hgggl.","rglllr","drrrrd",".dddd."];
  const small = [".hg.","ghgl","drrd",".dd."];
  function paint(t) {
    stamp(pond);
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24) % 48) / 48, x = i ? 13 : 8, y = i ? 7 : 15;
      ring(x, y, 2 + u * 4, 1 + u * 2, 0, 1, (a, b) => Math.pow((a - 10.5) / 7.5, 2) + Math.pow((b - 11.5) / 6.5, 2) <= 1 ? w2 : 0);
    }
    group(K, () => map(small, 13, 5, col));
    group(K, () => map(big, 8, 9, col));
    group(K, () => map(small, 4, 14, col));
    const k = (t / 12 | 0) % 4, p = [[14, 5], [9, 9], [5, 14], [9, 9]][k];
    if (t % 12 < 6) { px(p[0], p[1], W); px(p[0] - 1, p[1], w2); px(p[0], p[1] - 1, w2); }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mossy_stepping_stones_8bit;
},
function(){
const leather_suspenders_8bit = (() => {
  // 革のサスペンダー帯　12fps・36コマ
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

  const K = C("#24100a");
  const L = C("#8a4a26"), LH = C("#b87440"), G = C("#f4bc30"), GH = C("#ffe880"), GD = C("#a8700c"), st = C("#e8bc80");
  function paint(t) {
    const s = Math.sin(t * Math.PI / 18), jy = 10 + Math.round(s * 0.8), b = Math.round(s);
    group(K, () => {
      line(5, 4, 9 - b, 7, 2, L); line(9 - b, 7, 10, jy, 2, L);
      line(15, 4, 11 + b, 7, 2, L); line(11 + b, 7, 10, jy, 2, L);
      line(10, jy, 10 + b, 14, 2, L); line(10 + b, 14, 10, 17, 2, L);
    });
    px(6, 5, LH); px(15, 5, LH); px(10 + b, 14, LH);
    group(K, () => { rect(9, jy - 1, 4, 3, LH); px(10, jy, GH); px(11, jy, G); });
    const clip = (x, y) => group(K, () => { rect(x, y, 4, 2, G); rect(x, y, 4, 1, GH); px(x + 1, y + 2, GD); px(x + 2, y + 2, GD); });
    clip(4, 2); clip(14, 2); clip(9, 17);
    group(K, () => { rect(6 - b, 7, 4, 2, G); px(7 - b, 8, K); rect(12 + b, 7, 4, 2, G); px(14 + b, 8, K); });
    const k = t / 12 | 0, p = [[4, 2], [17, 2], [9, 17]][k];
    if (t % 12 < 6) { px(p[0], p[1], C("#ffffff")); px(p[0] + 1, p[1], C("#ffffff")); }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 36);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return leather_suspenders_8bit;
},
function(){
const yuzu_squash_8bit = (() => {
  // ゆずスカッシュの杯　12fps・24コマ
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
  function map(rows, x, y, colors) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, colors[r[i]]);
    }
  }

  const K = C("#3a2a18");
  const gl = C("#dff4ff"), Y0 = C("#f2a900"), Y1 = C("#ffd420"), Y2 = C("#ffee78"), W = C("#ffffff"), rind = C("#f09400"), pith = C("#fff6cc"), grn = C("#3aa850");
  const cup = layer(() => {
    poly([[4,5],[18,5],[16,20],[6,20]], gl);
    poly([[5,8],[17,8],[15,19],[7,19]], Y1);
    rect(5, 8, 12, 1, Y2); rect(7, 17, 9, 2, Y0); rect(14, 9, 2, 8, Y0);
  }, K);
  const slice = [".rrr.","rpypr","ryyyr","rpypr",".rrr."];
  function paint(t) {
    const b = (t % 24) < 12 ? 0 : 1;
    stamp(cup);
    group(K, () => { line(12, 13, 14, 2, 1, grn); px(14, 3, W); });
    rect(7, 9 + b, 3, 3, Y2); px(7, 9 + b, W);
    rect(11, 11 - b, 3, 3, Y2); px(11, 11 - b, W);
    map(slice, 8, 13, { r: rind, p: pith, y: Y2 });
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 6) % 24) / 24;
      px([7, 9, 13, 14][i], Math.round(18 - u * 9), W);
    }
    rect(7, 9, 1, 8, W);
    group(C("#a85e00"), () => { map(slice, 15, 3, { r: rind, p: pith, y: Y1 }); });
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yuzu_squash_8bit;
},
function(){
const pocket_water_pinball_8bit = (() => {
  // 水中の輪投げポケット機　12fps・48コマ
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

  const K = C("#3a1830");
  const cs = C("#ee4a5e"), ch = C("#ff9a9a"), cd = C("#a82440"), wa = C("#a8e8fc"), wb = C("#70ccf0"), W = C("#ffffff"), peg = C("#c89018"), gold = C("#ffd030");
  const R = [C("#ff3f98"), C("#ffb800"), C("#22a04a"), C("#8b50e0")];
  const shell = layer(() => {
    rect(5, 2, 12, 18, cs); rect(4, 3, 14, 16, cs);
    rect(5, 2, 12, 1, ch); rect(4, 3, 1, 15, ch); rect(17, 4, 1, 15, cd);
    rect(6, 4, 10, 11, wa); rect(6, 10, 10, 5, wb);
    px(7, 5, W); px(7, 6, W); px(8, 5, W);
    rect(8, 9, 1, 6, peg); rect(13, 10, 1, 5, peg);
  }, K);
  const hoop = (x, y, c) => { rect(x + 1, y, 2, 1, c); px(x, y + 1, c); px(x + 3, y + 1, c); rect(x + 1, y + 2, 2, 1, c); };
  function paint(t) {
    stamp(shell);
    hoop(12, 12, R[2]);
    [[7, 0, 8], [10, 16, 7], [6, 32, 5]].forEach(([x, d, h], i) => {
      const u = ((t + d) % 48) / 48, k = Math.sin(u * Math.PI);
      hoop(x + Math.round(Math.sin(u * 6.28)), Math.round(12 - h * k), R[[0, 1, 3][i]]);
    });
    for (let i = 0; i < 4; i++) { const u = ((t + i * 6) % 24) / 24; px(10 + (i % 3), Math.round(13 - u * 9), W); }
    const down = t < 8 ? 1 : 0;
    group(K, () => { rect(9, 16 + down, 4, 3 - down, gold); px(9, 16 + down, W); });
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pocket_water_pinball_8bit;
},
function(){
const weightlifting_snatch_8bit = (() => {
  // 重量挙げのスナッチ　12fps・48コマ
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

  const K = C("#20142a");
  const skin = C("#f0b489"), red = C("#e43a50"), hair = C("#3b2418"), belt = C("#ffd83a"), shoe = C("#33365a"), steel = C("#c9d2e6"), bl = C("#2a6ee8"), bh = C("#72b0ff"), W = C("#ffffff");
  function paint(t) {
    const tt = (t + 28) % 48;
    const q = tt < 8 ? 0 : tt < 18 ? (tt - 8) / 10 : tt < 40 ? 1 : 1 - (tt - 40) / 8;
    const s = q * q * (3 - 2 * q);
    const barY = Math.round(16 - 12 * s), dip = Math.round(2 * (1 - s)), sy = 11 + dip;
    group(K, () => {
      for (const d of [-1, 1]) {
        const c = d < 0 ? 10 : 11;
        line(c, 15 + (dip >> 1), c + 3 * d, 17, 2, skin);
        line(c + 3 * d, 17, c + 3 * d, 18, 1, skin);
        rect(c + 3 * d - 1, 19, 3, 1, shoe);
      }
    });
    group(K, () => { rect(8, sy, 6, 16 - sy, red); rect(8, 15, 6, 1, red); rect(8, 14, 6, 1, belt); });
    group(K, () => { line(8, sy, 5, barY + 1, 1, skin); line(13, sy, 16, barY + 1, 1, skin); });
    group(K, () => { rect(9, sy - 4, 4, 4, skin); rect(9, sy - 4, 4, 1, hair); });
    px(9, sy - 2, K); px(12, sy - 2, K);
    group(K, () => rect(3, barY, 16, 1, steel));
    group(K, () => { rect(2, barY - 2, 2, 5, bl); rect(2, barY - 2, 1, 5, bh); rect(18, barY - 2, 2, 5, bl); rect(18, barY - 2, 1, 5, bh); });
    px(5, barY, skin); px(16, barY, skin);
    if (tt >= 20 && tt < 40 && tt % 8 < 5) { px(3, 11, belt); px(2, 11, belt); px(4, 11, belt); px(3, 10, belt); px(3, 12, belt); px(18, 13, W); }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return weightlifting_snatch_8bit;
}
]);
