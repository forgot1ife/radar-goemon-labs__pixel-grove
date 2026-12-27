window.pixelBatch("6151-8bit",[
function(){
const cloud_sheep_spirit_8bit = (() => {
  // 雷雲を纏う綿羊精　12fps・48コマ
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

  const K = C("#251728");
  const col = { w: C("#ffffff"), s: C("#b4c0e8"), f: C("#ffd9c4"), e: C("#e8a996"), k: K, p: C("#ff8298"), l: C("#6a5378"), y: C("#ffd81c") };
  const wool = [".....www.ww....","...wwwwwwwwww..","..wwwwwswwwwww.",".wwwwwwwwwswwww",".wwwwwwwwwwwwws",".wwwwwswwwwwwss","..wwwwwwwswwss.","...sswwwwwsss..","....sss.sss...."];
  const head = ["..www..",".wwwww.","eefffee",".fkfkf.",".pfffp.","..fff.."];
  const bolt = [".yy","yy.","yyy",".yy",".y.","y.."];
  function paint(t) {
    const h = Math.round(Math.abs(Math.sin(t * Math.PI / 24)) * 2);
    group(K, () => {
      for (const x of [8, 10, 14, 16]) rect(x, 16 - h, 1, h ? 2 : 3, col.l);
    });
    group(K, () => map(wool, 5, 8 - h, col));
    group(K, () => map(head, 2, 9 - h, col));
    const a = t % 24;
    if (a < 10) group(C("#a85c00"), () => map(bolt, 16, 2, col));
    if (a >= 8 && a < 20) group(C("#a85c00"), () => map(bolt, 3, 2, col));
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cloud_sheep_spirit_8bit;
},
function(){
const baker_bread_peel_8bit = (() => {
  // 焼き窯のパン職人　12fps・48コマ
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
  function map(rows, x, y, colors) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, colors[r[i]]);
    }
  }

  const K = C("#251728");
  const col = { w: C("#ffffff"), q: C("#c9d3ec"), h: C("#6b3a24"), s: C("#f6c59c"), k: K, r: C("#d9364a"), a: C("#e2cfa4"), p: C("#474a72"), o: C("#7a4428"), b: C("#c9741f"), B: C("#f0a53a"), l: C("#ffe08a"), d: C("#c88638") };
  const man = ["..www...",".wwwwww.",".wwwwww.","..qqqq..","..hsss..","..hsks..","..shhhh.","...sss..","..wrrw..",".wwwrww.",".qwwwww.",".qaaaaw.","..aaaa..","..pppp..","..p..p..","..p..p..",".oo..oo."];
  const loaf = [".BllB.","BllBBB","bBBBBb"];
  function paint(t) {
    const dx = Math.round(Math.sin(t * Math.PI / 24) * 0.8);
    group(K, () => map(man, 2, 3, col));
    group(K, () => { line(7 + dx, 15, 12 + dx, 14, 1, col.d); rect(12 + dx, 13, 7, 2, col.d); });
    group(C("#6a300c"), () => map(loaf, 12 + dx, 10, col));
    group(K, () => { line(6, 13, 8 + dx, 15, 2, col.w); px(9 + dx, 15, col.s); });
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 12) % 24) / 24, y = Math.round(8 - u * 4), x = 13 + i * 4 + dx;
      const s = u < 0.5 ? 0 : 1;
      group(C("#8fa3d4"), () => { px(x + s, y, col.w); px(x + 1 - s, y - 1, col.w); });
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
return baker_bread_peel_8bit;
},
function(){
const pin_location_bounce_8bit = (() => {
  // 跳ねる地図ピン印　12fps・36コマ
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

  const K = C("#4a1030");
  const col = { r: C("#ee3148"), d: C("#a5123a"), h: C("#ff9a96"), w: C("#ffffff") };
  const pin = ["..rrrr..",".rhhrrr.","rhrrrrrd","rhrwwrrd","rrrwwrrd","rrrrrrrd",".rrrrrd.",".rrrrdd.","..rrdd..","...rd...","...dd..."];
  const blue = C("#3567c8"), sky = C("#7fb4f8");
  function paint(t) {
    const u = ((t + 5) % 18) / 18, h = Math.round(Math.sin(Math.PI * u) * 2);
    const v = ((t + 8) % 18) / 18, rx = 4 + Math.round(v * 5), c = v < 0.55 ? blue : sky;
    for (const s of [-1, 1]) {
      const x = s < 0 ? 10 - rx : 11 + rx;
      px(x, 18, c);
      for (const y of [17, 19]) { px(x - s, y, c); px(x - 2 * s, y, c); }
    }
    for (const y of [16, 20]) rect(13 - rx, y, 2 * rx - 4, 1, c);
    rect(8 + h, 18, 6 - h * 2, 2, blue);
    group(K, () => map(pin, 7, 4 - h, col));
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 36);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pin_location_bounce_8bit;
},
function(){
const quokka_smile_8bit = (() => {
  // ほほえむクオッカ　12fps・48コマ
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
  function map(rows, x, y, colors) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, colors[r[i]]);
    }
  }

  const K = C("#2a1620");
  const col = { m: C("#ad6c38"), l: C("#c98a4c"), d: C("#7a4526"), c: C("#f4d2a2"), p: C("#ff9292"), k: K, w: C("#ffffff"), t: C("#e8566c") };
  const face = [".mm.......mm.","mppm.....mppm","mpmmmmmmmmmpm",".mllmmmmmmmm.","mlmmmmmmmmmmm","mmwkmmmmmwkmm","mmkkmcccmkkmm","mpmccckcccmpm",".mmckccckcmm.","..mccktkccm.."];
  const body = ["..mmmmmmm..",".mmcccccmm.",".mdcccccdm.",".mmddcddmm.","..mmcccmm..",".ddd...ddd."];
  function paint(t) {
    const u = t % 24, hop = u < 12 ? Math.round(Math.sin(u / 12 * Math.PI) * 2) : 0;
    group(K, () => { line(14, 18 - hop, 18, 17 - hop, 2, col.d); line(18, 17 - hop, 18, 14 - hop, 1, col.d); });
    group(K, () => map(body, 5, 14 - hop, col));
    group(K, () => map(face, 4, 4 - hop, col));
    if (t >= 38 && t < 42) { for (const x of [6, 13]) { rect(x, 9 - hop, 2, 1, col.m); rect(x, 10 - hop, 2, 1, K); } }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quokka_smile_8bit;
},
function(){
const baked_apple_cinnamon_8bit = (() => {
  // 焼き林檎のバニラ添え　12fps・48コマ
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
  function map(rows, x, y, colors) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(x + i, y + j, colors[r[i]]);
    }
  }

  const K = C("#2b1220");
  const col = { r: C("#d2342e"), d: C("#8a1624"), h: C("#ff8c50"), t: C("#6e2010"), v: C("#fff0c4"), w: C("#ffffff"), s: C("#d8b46c"), c: C("#a9602a"), e: C("#e0a060"), p: C("#f0f4ff"), q: C("#a7b6da") };
  const apple = ["..rrr..rrr..",".rrrttttrrr.","rhhrrrrrrrrr","rhrrrrrrrrrr","rhrrrrrrrrrd","rrrrrrrrrrdd",".rrrrrrrrdd.","..ddrrrddd.."];
  const scoop = [".wwvv.","wwvvvv","vvvvvs",".vvvv."];
  function paint(t) {
    const d = t % 48 < 24 ? 0 : 1;
    group(K, () => { rect(2, 18, 18, 1, col.p); rect(4, 19, 14, 1, col.q); });
    group(K, () => map(apple, 5, 10, col));
    group(K, () => { line(12, 10, 17, 5, 2, col.c); px(13, 9, col.e); px(15, 7, col.e); });
    group(K, () => { map(scoop, 7, 7, col); rect(8, 11, 1, 1 + d, col.v); rect(12, 11, 1, 2 - d, col.v); });
    const f = (t / 6 | 0) % 4;
    group(C("#8c9fd0"), () => {
      for (let j = 0; j < 4; j++) px(4 + ((j + f) % 4 < 2 ? 0 : 1), 7 - j - (f % 2), col.w);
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
return baked_apple_cinnamon_8bit;
},
function(){
const braided_beard_8bit = (() => {
  // 三つ編みひげ　12fps・48コマ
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

  const K = C("#3a1c10");
  const col = { s: C("#f2b98e"), S: C("#cc8a62"), y: C("#eaa82c"), h: C("#ffe070"), o: C("#a8640e"), l: C("#b4483c") };
  const top = ["....ssssss....","...sssSSsss...","..hhhhSShhhh..",".hhhhhhhhhhhh.","hhyyyllllyyyhh","h.yoyyyyyyoy.h","..yyoyyoyyoy..","..yoyy.yy.yo.."];
  const G = C("#ffe85a"), Gd = C("#b87c08");
  function braid(x, y, n, sw) {
    group(K, () => {
      for (let i = 0; i < n; i++) {
        const dx = Math.round(sw * i / (n + 1));
        px(x + dx, y + i, i % 2 ? col.o : col.h); px(x + 1 + dx, y + i, i % 2 ? col.h : col.o);
      }
      const ex = x + Math.round(sw * n / (n + 1));
      rect(ex - 1, y + n, 4, 1, G); px(ex + 2, y + n, Gd);
      rect(ex + Math.round(sw * 0.4), y + n + 1, 2, 1, col.y);
      rect(ex - 1 + sw, y + n + 2, 4, 1, col.y); px(ex + sw, y + n + 2, col.h);
    });
  }
  function paint(t) {
    const sw = Math.round(1.4 * Math.sin(t * Math.PI / 24));
    braid(5, 10, 4, sw);
    braid(15, 10, 4, sw);
    braid(10, 10, 6, sw);
    group(K, () => map(top, 4, 3, col));
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return braided_beard_8bit;
},
function(){
const cold_compress_pack_8bit = (() => {
  // 保冷ジェルパック　12fps・48コマ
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

  const K = C("#1e3a66");
  const P = C("#d8efff"), Q = C("#8fc4ee"), B = C("#3f9ee0"), L = C("#9adcff"), W = C("#ffffff"), M = C("#6fa6e0");
  const pack = layer(() => {
    rect(3, 8, 16, 12, P);
    for (let x = 4; x < 18; x += 2) { px(x, 8, Q); px(x, 19, Q); }
    rect(5, 10, 12, 8, B);
  }, K);
  function paint(t) {
    stamp(pack);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
      const x = 6 + i * 3 - (j % 2), y = 10 + j * 3 + ((t + i * 7 + j * 5) % 24 < 12 ? 0 : 1);
      if (x < 5) continue;
      rect(x, y, 2, 1, L); px(x, y, W);
    }
    const g = (t % 24);
    for (let y = 10; y < 18; y++) { const x = g + 16 - y; if (x >= 5 && x < 17) px(x, y, W); }
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48, x = 4 + i * 6, y = Math.round(5 - u * 3);
      group(M, () => { rect(x, y, u < 0.6 ? 3 : 2, 1, W); if (u < 0.5) px(x + 1, y - 1, W); });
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
return cold_compress_pack_8bit;
},
function(){
const electric_ice_crusher_8bit = (() => {
  // 電動クラッシュ氷機　12fps・48コマ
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

  const K = C("#1d2a4c");
  const B = C("#5cc4ec"), BL = C("#b4ecff"), BD = C("#2f7fb4"), G = C("#e4f8ff"), R = C("#ee4458"), I = C("#d2f4ff"), J = C("#6cc4ea"), W = C("#ffffff"), D = C("#2b3d66");
  const body = layer(() => {
    rect(3, 18, 16, 2, B); rect(3, 19, 16, 1, BD);
    rect(15, 11, 3, 7, B); rect(17, 11, 1, 7, BD);
    rect(4, 8, 15, 4, B); rect(4, 8, 14, 1, BL); rect(4, 11, 15, 1, BD);
    rect(6, 5, 9, 3, G); rect(5, 4, 11, 1, BL);
  }, K);
  function paint(t) {
    const c = t % 24, h = 1 + Math.floor((t % 48) / 16);
    stamp(body, t % 4 === 1 ? 1 : 0, 0);
    rect(7, 6, 2, 2, J); px(7, 6, W); rect(11, 6, 2, 2, J); px(11, 6, W);
    if (c < 10) group(K, () => { rect(9, 2 + (c >> 1), 2, 2, I); px(9, 2 + (c >> 1), W); });
    rect(8, 8, 5, 4, D);
    if (t % 8 < 4) { rect(8, 10, 5, 1, W); rect(10, 8, 1, 4, W); }
    else { px(9, 9, W); px(11, 11, W); px(11, 9, W); px(9, 11, W); px(10, 10, W); }
    px(15, 9, R); px(16, 9, R); px(15, 10, R); px(16, 10, R);
    group(K, () => {
      for (let i = 0; i < h; i++) rect(5 + i * 2, 17 - i, 9 - i * 4 > 1 ? 9 - i * 4 : 1, 1, i % 2 ? W : I);
    });
    px(7, 17, J); px(11, 17, J);
    px(9 + (t % 3), 12 + (t % 5), J); px(11 - (t % 2), 12 + ((t + 2) % 5), I);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return electric_ice_crusher_8bit;
},
function(){
const table_curling_8bit = (() => {
  // 卓上ミニカーリング　12fps・60コマ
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

  const K = C("#2e1a18");
  const wood = C("#e3aa62"), woodH = C("#f7cc88"), woodD = C("#9a5a2c"), blue = C("#2f74e0"), W = C("#ffffff"), red = C("#e83044"), pink = C("#ff9aa0"), Y = C("#ffd83a");
  const lane = layer(() => {
    poly([[2,13],[6,17],[6,19],[2,15]], woodD);
    poly([[6,17],[18,6],[18,8],[6,19]], woodD);
    poly([[2,13],[13,2],[19,7],[6,18]], wood);
    line(5, 12, 12, 5, 1, woodH);
    ell(13, 7, 3, 3, blue); ell(13, 7, 2, 2, W); rect(12, 6, 3, 3, blue); px(13, 7, W);
  }, K);
  function paint(t) {
    const tt = (t + 36) % 60;
    const e = tt < 30 ? 1 - Math.pow(1 - tt / 30, 3) : tt < 50 ? 1 : 1 - (tt - 50) / 10;
    const x = Math.round(4 + 8 * e), y = Math.round(13 - 7 * e);
    stamp(lane);
    group(K, () => { rect(x, y + 1, 4, 2, red); rect(x + 1, y, 2, 4, red); px(x + 1, y + 1, pink); px(x + 2, y, W); });
    if (tt >= 30 && tt < 46) {
      const r = tt < 34 ? 1 : tt < 42 ? 2 : 1;
      group(C("#b4740c"), () => { rect(17 - r, 4, r * 2 + 1, 1, Y); rect(17, 4 - r, 1, r * 2 + 1, Y); px(17, 4, W); });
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
return table_curling_8bit;
},
function(){
const clip_dispenser_8bit = (() => {
  // 磁石のクリップ入れ　12fps・48コマ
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

  const K = C("#251728");
  const g0 = C("#dcf3ff"), g1 = C("#9cd0ec"), W = C("#ffffff"), navy = C("#3d4a78"), navyH = C("#6676ac"), cap = C("#9aa0b8");
  const R = C("#ee3b50"), Yc = C("#ffc927"), Bc = C("#2f86e8"), Gc = C("#38b860"), Pc = C("#ff72b0");
  const jar = layer(() => {
    ell(11, 13, 6.5, 5, g0);
    ring(11, 13, 6.5, 5, 0, 1, g1);
    rect(5, 17, 13, 3, navy); rect(5, 17, 13, 1, navyH);
    px(7, 11, W); px(7, 12, W); px(8, 10, W);
    rect(8, 15, 2, 1, Bc); rect(12, 16, 2, 1, R); rect(11, 14, 1, 2, Gc);
    rect(8, 8, 7, 1, cap);
  }, K);
  function paint(t) {
    stamp(jar);
    const s = (i) => Math.round(Math.sin(t * Math.PI / 8 + i * 2.1) * 0.7);
    const clip = (x, y, c, v) => group(K, () => {
      if (v) { rect(x, y, 1, 4, c); rect(x + 2, y, 1, 4, c); px(x + 1, y, c); px(x + 1, y + 3, c); }
      else { rect(x, y, 4, 1, c); rect(x, y + 2, 4, 1, c); px(x, y + 1, c); px(x + 3, y + 1, c); }
    });
    clip(4 + s(0), 4, R, 1);
    clip(15 + s(1), 4, Gc, 1);
    clip(7, 2 + (s(2) > 0 ? 1 : 0), Yc, 0);
    clip(12 + s(3), 2, Bc, 0);
    clip(9 + s(4), 4, Pc, 0);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clip_dispenser_8bit;
}
]);
