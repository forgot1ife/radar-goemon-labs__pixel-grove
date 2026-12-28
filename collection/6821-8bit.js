window.pixelBatch("6821-8bit",[
function(){
const iced_matcha_float_cup_8bit = (() => {
  // 白アイス乗せの冷たい抹茶フロート 12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    }
    return c;
  }
  const K = rgb("#251728");
  const W = rgb("#fffdf6");
  let ox = 0, oy = 0;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (c && xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) buf[yi * S + xi] = rgb(c);
  }
  function fx(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (c && xi >= 1 && yi >= 1 && xi <= S - 2 && yi <= S - 2) post.push([xi, yi, rgb(c)]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 99, hi = -99;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function steam(x, y, h, f, seed, per, c = "#dfe6f5") {
    for (let k = 0; k < h; k++) {
      if (((k - Math.floor(f * 6 / (per / 6)) + seed * 3) % 4 + 4) % 4 >= 2) continue;
      const sx = x + Math.round(Math.sin(k * 1.1 - f * Math.PI * 2 / per * 2 + seed) * 0.65);
      fx(sx, y - k, c);
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = K) {
    scr.set(buf);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const bob = Math.sin(f * Math.PI * 2 / P * 2) > 0 ? 1 : 0;
        poly([[7,10],[16,10],[14,19],[9,19]], "#4d9e38");
        line(8, 11, 9, 18, "#c9f09c");
        line(8, 19, 15, 19, "#cbe6f7");
        off(0, -bob, () => {
          ell(11.5, 8, 3.6, 3.0, "#fffdf5");
          ell(13, 5, 1.5, 1.5, "#e0343a");
          line(14, 4, 16, 3, "#4a2e1c");
        });
        fx(5, 13 - (f % 3), "#d6f5ff");
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    post.length = 0;
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return iced_matcha_float_cup_8bit;
},
function(){
const wooden_clack_crocodile_8bit = (() => {
  // 口をパクパク開く木製ワニ玩具 12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    }
    return c;
  }
  const K = rgb("#251728");
  const W = rgb("#fffdf6");
  let ox = 0, oy = 0;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (c && xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) buf[yi * S + xi] = rgb(c);
  }
  function fx(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (c && xi >= 1 && yi >= 1 && xi <= S - 2 && yi <= S - 2) post.push([xi, yi, rgb(c)]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 99, hi = -99;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function steam(x, y, h, f, seed, per, c = "#dfe6f5") {
    for (let k = 0; k < h; k++) {
      if (((k - Math.floor(f * 6 / (per / 6)) + seed * 3) % 4 + 4) % 4 >= 2) continue;
      const sx = x + Math.round(Math.sin(k * 1.1 - f * Math.PI * 2 / per * 2 + seed) * 0.65);
      fx(sx, y - k, c);
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = K) {
    scr.set(buf);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const open = Math.sin(f * Math.PI * 2 / P * 4) > 0 ? 1 : 0;
        // Body & tail
        poly([[11,13],[20,11],[19,15],[11,15]], "#4ca84c");
        px(13, 11, "#ffe66d"); px(17, 11, "#ffe66d");
        ell(10, 16, 1.5, 1.5, "#c4844b");
        ell(16, 16, 1.5, 1.5, "#c4844b");
        // Lower jaw
        line(4, 14, 10, 14, "#4ca84c");
        px(5, 13, "#ffffff");
        // Snapping upper head
        line(4, 12 - open * 2, 10, 11, "#4ca84c");
        rect(8, 9, 3, 3, "#8ad665");
        px(9, 10, "#1a1524");
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    post.length = 0;
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return wooden_clack_crocodile_8bit;
},
function(){
const porcelain_blue_vase_8bit = (() => {
  // 白地に青い唐草の丸い磁器花瓶 12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    }
    return c;
  }
  const K = rgb("#251728");
  const W = rgb("#fffdf6");
  let ox = 0, oy = 0;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (c && xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) buf[yi * S + xi] = rgb(c);
  }
  function fx(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (c && xi >= 1 && yi >= 1 && xi <= S - 2 && yi <= S - 2) post.push([xi, yi, rgb(c)]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 99, hi = -99;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function steam(x, y, h, f, seed, per, c = "#dfe6f5") {
    for (let k = 0; k < h; k++) {
      if (((k - Math.floor(f * 6 / (per / 6)) + seed * 3) % 4 + 4) % 4 >= 2) continue;
      const sx = x + Math.round(Math.sin(k * 1.1 - f * Math.PI * 2 / per * 2 + seed) * 0.65);
      fx(sx, y - k, c);
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = K) {
    scr.set(buf);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        ell(11.5, 14, 5.6, 5.2, "#eef4fc");
        rect(9, 5, 5, 5, "#ffffff");
        line(8, 4, 15, 4, "#234a9e");
        line(9, 8, 14, 8, "#234a9e");
        line(9, 18, 14, 18, "#234a9e");
        // Staggered cobalt lotus pattern
        px(11, 13, "#234a9e"); px(11, 14, "#8ec2ff"); px(11, 15, "#234a9e");
        px(8, 15, "#234a9e"); px(14, 14, "#234a9e");
        line(8, 12, 8, 15, "#ffffff");
        if ((f % 20) < 6) fx(7, 11, "#ffffff");
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    post.length = 0;
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return porcelain_blue_vase_8bit;
},
function(){
const wooden_croquet_mallet_8bit = (() => {
  // 縞模様の木製クロッケー木槌と球 12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    }
    return c;
  }
  const K = rgb("#251728");
  const W = rgb("#fffdf6");
  let ox = 0, oy = 0;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (c && xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) buf[yi * S + xi] = rgb(c);
  }
  function fx(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (c && xi >= 1 && yi >= 1 && xi <= S - 2 && yi <= S - 2) post.push([xi, yi, rgb(c)]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 99, hi = -99;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function steam(x, y, h, f, seed, per, c = "#dfe6f5") {
    for (let k = 0; k < h; k++) {
      if (((k - Math.floor(f * 6 / (per / 6)) + seed * 3) % 4 + 4) % 4 >= 2) continue;
      const sx = x + Math.round(Math.sin(k * 1.1 - f * Math.PI * 2 / per * 2 + seed) * 0.65);
      fx(sx, y - k, c);
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = K) {
    scr.set(buf);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _draw = (f, P) => {
        const u = f / P;
        const sw = u < 0.35 ? -2 : 0;
        const roll = u >= 0.35 ? Math.round(Math.sin((u - 0.35) / 0.65 * Math.PI) * 3) : 0;
        // Shaft & head
        line(8 + sw, 4, 8, 15, "#d99d62");
        line(8 + sw, 4, 8 + Math.round(sw * 0.6), 7, "#e63b3e");
        rect(4, 15, 9, 4, "#d99d62");
        line(5, 15, 5, 18, "#e63b3e");
        line(11, 15, 11, 18, "#e63b3e");
        // Blue wooden ball
        ell(16 + roll, 17, 2.2, 2.2, "#2d67c4");
        px(15 + roll, 16, "#c4ebff");
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    post.length = 0;
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return wooden_croquet_mallet_8bit;
},
function(){
const wooden_castanet_pair_8bit = (() => {
  // 赤い紐で結んだ木製カスタネット 12fps・36コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const post = [];
  const rgbCache = Object.create(null);
  function rgb(h) {
    if (typeof h === "number") return h;
    let c = rgbCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = rgbCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    }
    return c;
  }
  const K = rgb("#251728");
  const W = rgb("#fffdf6");
  let ox = 0, oy = 0;
  function px(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (c && xi >= 2 && yi >= 2 && xi <= S - 3 && yi <= S - 3) buf[yi * S + xi] = rgb(c);
  }
  function fx(x, y, c) {
    const xi = Math.round(x) + ox, yi = Math.round(y) + oy;
    if (c && xi >= 1 && yi >= 1 && xi <= S - 2 && yi <= S - 2) post.push([xi, yi, rgb(c)]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 99, hi = -99;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) px(x + i, y + j, pal[ch]);
      }
    }
  }
  function steam(x, y, h, f, seed, per, c = "#dfe6f5") {
    for (let k = 0; k < h; k++) {
      if (((k - Math.floor(f * 6 / (per / 6)) + seed * 3) % 4 + 4) % 4 >= 2) continue;
      const sx = x + Math.round(Math.sin(k * 1.1 - f * Math.PI * 2 / per * 2 + seed) * 0.65);
      fx(sx, y - k, c);
    }
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function flush(edgeCol = K) {
    scr.set(buf);
    if (edgeCol) {
      const ec = rgb(edgeCol);
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const i = y * S + x;
          if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) scr[i] = ec;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const [x, y, col] = post[i];
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) scr[y * S + x] = col;
    }
    ctx.putImageData(img, 0, 0);
  }

  const _per = 36;
  
  const _draw = (f, P) => {
        const op = (f % 18) < 9 ? 2 : 0;
        // Bright red loop cord
        ell(6, 7, 2.5, 2.5, "#f03c42");
        px(6, 7, "#251728");
        // Distinct lower & upper wooden clam shells clapping!
        ell(13, 15, 5.8, 3.0, "#753618");
        line(8, 13, 18, 14, "#251728");
        ell(13, 11 - op, 5.8, 3.0, "#b86835");
        px(10, 10 - op, "#f2b879");
        if (op === 0) fx(20, 8, "#ff5c6b");
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    buf.fill(0);
    post.length = 0;
    ox = 0; oy = 0;
    _draw(f, _per);
    flush();
    return canvas;
  };
})();
return wooden_castanet_pair_8bit;
},
function(){
const pressed_autumn_leaf_sheet_8bit = (() => {
  // 押し花にした紅葉の和紙シート 12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#fffaf0", P: "#f5e7ce", p: "#e3cca7", s: "#c4a77d", F: "#d6ba90",
    d: "#5c1622", R: "#d9382f", r: "#a81e28", O: "#f5763a", H: "#ffae62",
    g: "#7d4a10", G: "#e8a81e", Y: "#fff07c", f: "#d9a234"
  };

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const lift = Math.sin(a + 0.4) > 0.3 ? 1 : 0;

    // 少し傾いた手漉き和紙シート
    art(3, 4, [
      "..WWWWWWWWWWWWPP.",
      ".WWPPPPPPPPPPPPp.",
      ".WPPpPPPPPPpPPpp.",
      ".WPPPPPPPPPPPPPp.",
      "WPPPPPpPPPPPPPPp.",
      "WPPPPPPPPPPpPPpp.",
      "WPpPPPPPPPPPPPPp.",
      "WPPPPPPPPPPPPPpp.",
      "WPPPPpPPPPPPPPps.",
      "WPPPPPPPPPPPPPps.",
      ".WPPPPPPPPpPPPps.",
      ".WPPPPPPPPPPPpss.",
      ".WPPpPPPPPPPPps..",
      ".WPpPPPPPPPPpss..",
      ".WPPPPPPPPpPsf...",
      "..pPPPPpPPPps...."
    ], pal);

    // 右上角が風でそっと揺れる
    if (lift) {
      px(18, 3, pal.W); px(19, 3, pal.P);
      px(19, 4, pal.p); px(20, 4, pal.s); px(19, 5, pal.s);
    } else {
      px(19, 4, pal.W); px(19, 5, pal.P); px(19, 6, pal.p); px(19, 7, pal.s);
    }
    // 和紙の右下折り返し
    px(16, 17, pal.W); px(17, 17, pal.p);
    px(16, 18, pal.p); px(15, 19, pal.s);

    // 光の波が和紙の上を静かに横切る
    const wave = (f / N) * 26 - 4;
    for (let y = 5; y <= 18; y++) {
      const wx = Math.round(wave - (y - 5) * 0.45);
      if (wx >= 4 && wx <= 17 && g[y * S + wx] === pal.P) px(wx, y, pal.W);
    }

    // 和紙の繊維・金箔
    px(12, 5, pal.f);
    px(4, 16, pal.f); px(5, 16, pal.F);
    px(16, 13, pal.F); px(17, 13, pal.f);
    px(10, 17, pal.F);

    // 右上の小さな赤い葉
    art(14, 5, [
      ".OH",
      "rOR",
      ".d."
    ], pal);

    // 左上の押し花モミジ
    art(5, 6, [
      "...H...",
      ".r.O.R.",
      "HOdOdOR",
      ".rROOr.",
      "..rOr..",
      "...d...",
      "..d...."
    ], pal);
    if (Math.sin(a) > 0.25) {
      px(7, 8, pal.H); px(9, 7, pal.O);
    }

    // 右下の扇形黄金イチョウ
    art(11, 11, [
      ".YY.GG.",
      "YYGGGGY",
      ".GGYGG.",
      "..gGg..",
      "...g...",
      "...g..."
    ], pal);
    if (Math.cos(a) > 0.15) {
      px(12, 12, pal.W); px(15, 12, pal.Y);
    }

    // そよ風にきらめく金の星粒（すっきり1pxクロス）
    const sk = (f + 4) % 48;
    if (sk < 14) {
      const sx = 20, sy = 3 + (lift ? 0 : 1);
      dot(sx, sy, sk >= 2 && sk <= 8 ? pal.W : pal.Y);
      if (sk >= 3 && sk <= 7) {
        dot(sx - 1, sy, pal.f); dot(sx + 1, sy, pal.f);
        dot(sx, sy - 1, pal.f); dot(sx, sy + 1, pal.f);
      }
    }
    const sk2 = (f + 26) % 48;
    if (sk2 < 10) {
      dot(3, 19 - Math.floor(sk2 / 3), sk2 < 5 ? pal.G : pal.f);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return pressed_autumn_leaf_sheet_8bit;
},
function(){
const wooden_garlic_press_8bit = (() => {
  // 木製すりこぎと小さな薬味鉢 12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    L: "#f0ab7d", C: "#d47a4b", c: "#a34d2e", D: "#6b2e1e",
    I: "#ba8450", i: "#8c5b34", d: "#593822",
    S: "#ffe896", s: "#e0a63f", g: "#a36b22", H: "#70ba3c",
    W: "#fae0a8", w: "#d69c56", b: "#9e622d", B: "#6e401d"
  };

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const tipX = 11.5 + Math.cos(a) * 2.0;
    const tipY = 12.2 + Math.sin(a) * 0.5;
    const topX = 13.0 + Math.cos(a + 0.25) * 2.8;
    const topY = 3.5 + Math.sin(a + 0.25) * 0.4;

    // 素焼きのすり鉢（右端に小さな注ぎ口）
    art(3, 10, [
      "...LLLLLCCCCCcc...",
      ".LLLidIdIdIdIdCCc.",
      "LLidIdSSssSgIdIcCL",
      "LCCiIssSssHsgdiCc.",
      "LCCcCIIIIIIIIccCc.",
      ".LCCcccccccccccc..",
      "..LCccccccccccc...",
      "..LDCCCCCCCCccD...",
      "...LcccccccccD....",
      "....DDDDDDDDD.....",
      ".....cDDDDDc......"
    ], pal);

    // 鉢の中のごまと薬味の粒を揺らす
    const ox = Math.round(Math.cos(a + Math.PI) * 0.8);
    px(10 + ox, 12, pal.S);
    px(12 + ox, 13, pal.H);
    px(14 + ox, 12, pal.s);

    // すりこぎ（上は細く、下へ少し太くなるすっきりした木の棒）
    const steps = 10;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const sx = Math.round(topX + (tipX - topX) * t);
      const sy = Math.round(topY + (tipY - topY) * t);
      px(sx - 1, sy, k === 2 ? pal.b : pal.W);
      px(sx, sy, t > 0.82 ? pal.s : k === 2 ? pal.B : pal.w);
      if (t > 0.55) px(sx + 1, sy, t > 0.82 ? pal.g : pal.b);
    }
    px(topX - 1, topY, pal.W);
    px(topX, topY, pal.w);

    // 立ち上る香ばしい薬味とごまの粒（すっきり小粒）
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 12) % N) / N;
      if (t > 0.72) continue;
      const mx = 6 + i * 5 + Math.round(Math.sin(t * Math.PI * 2 + i) * 0.8);
      const my = 9 - Math.round(t * 6.0);
      if (my >= 2 && my <= 9) {
        dot(mx, my, i === 1 ? pal.H : pal.g);
        if (i !== 1 && my > 2) dot(mx, my - 1, pal.S);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_garlic_press_8bit;
},
function(){
const starlight_ribbon_trail_8bit = (() => {
  // 星屑を纏う蒼いリボン軌跡 12fps・48コマ
  const S = 24, N = 48;
  const K = "#1b1c3a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const W = "#ffffff";
  const B5 = "#ccf3ff", B4 = "#7cd9ff", B3 = "#38a6f5", B2 = "#1f68c9", B1 = "#193a85";
  const V1 = "#4a4eb8", V0 = "#2b2b73";
  const G3 = "#fff6b8", G2 = "#ffcf38", G1 = "#c97d14";

  function curve(t, ph) {
    const bx = 3.6 + t * 15.6;
    const by = 18.8 - t * 14.2;
    const env = Math.sin(t * Math.PI);
    const wave = Math.sin(t * Math.PI * 2 + 0.25) * 3.1 + Math.sin(ph - t * Math.PI * 2) * 0.65 * env;
    const x = bx - 0.66 * wave;
    const y = by - 0.75 * wave;
    // 両端がすっと尖る薄いシルクリボン幅
    const hw = 0.05 + 1.05 * Math.pow(env, 0.9);
    return [x, y, hw];
  }

  function star(cx, cy, r, cArm, cRim) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r <= 0) return;
    dot(cx, cy, W);
    if (r >= 2) {
      dot(cx - 1, cy, cArm); dot(cx + 1, cy, cArm);
      dot(cx, cy - 1, cArm); dot(cx, cy + 1, cArm);
    }
    if (r >= 3) {
      dot(cx - 2, cy, cRim); dot(cx + 2, cy, cRim);
      dot(cx, cy - 2, cRim); dot(cx, cy + 2, cRim);
    }
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const pulsePos = f / N;

    // 細く追う副リボン（淡い水色）
    for (let i = 6; i <= 32; i++) {
      const t = i / 40;
      const [x, y] = curve(t, ph - 0.6);
      px(x + 1.8, y + 2.2, i % 3 === 0 ? B4 : B2);
    }

    // 中央のねじれ折り返し（濃い藍色の裏面）
    for (let i = 16; i <= 32; i++) {
      const t = i / 48;
      const [x, y, hw] = curve(t, ph);
      for (let s = -hw - 0.2; s <= hw + 0.2; s += 0.5) {
        px(x + s * 0.55, y - s * 0.78, Math.abs(s) < hw * 0.5 ? V1 : V0);
      }
    }

    // 前面の蒼いシルクリボン本体（先端がシャープなS字カーブ）
    for (let i = 0; i <= 64; i++) {
      const t = i / 64;
      const [x, y, hw] = curve(t, ph);
      const waveDist = Math.abs(t - pulsePos);
      const pulse = Math.min(waveDist, 1 - waveDist) < 0.09;
      for (let s = -hw; s <= hw; s += 0.45) {
        const u = Math.abs(s) / (hw || 1);
        let col = B2;
        if (pulse && u < 0.55) col = W;
        else if (u < 0.35) col = B5;
        else if (s < 0) col = B4;
        else col = u > 0.7 ? B1 : B3;
        px(x - s * 0.66, y - s * 0.75, col);
      }
    }

    // 主役の黄金・水色スター（リボンから離してくっきり配置）
    const sA = [2, 3, 2, 2, 1, 2, 2, 1][Math.floor(f / 6) % 8];
    const sB = [2, 1, 2, 2, 3, 2, 2, 1][Math.floor((f + 12) / 6) % 8];
    star(17, 17, sA, G2, G1);
    star(6, 6, sB, B4, B2);

    // 零れ落ちる星屑粒
    const seeds = [
      [12, 18, 0, G2],
      [4, 12, 12, B3],
      [19, 11, 24, G1],
      [11, 4, 36, B3],
      [19, 4, 6, G2]
    ];
    for (const [bx, by, delay, col] of seeds) {
      const age = ((f - delay) % N + N) % N;
      const u = age / N;
      if (u > 0.65) continue;
      const sy = by - Math.round(Math.sin(u / 0.65 * Math.PI) * 1.4);
      dot(bx, sy, u > 0.15 && u < 0.4 ? G3 : col);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return starlight_ribbon_trail_8bit;
},
function(){
const level_up_chevron_badge_8bit = (() => {
  // 三連矢印が昇るレベルアップUI 12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const GOLD = ["#7a3a14", "#ba6c14", "#eda21e", "#ffd438", "#fff38c", "#ffffff"];
  const OR = "#e86e1c";

  function chevron(tipY, halfW, glow) {
    // 尖った上向きシェブロン（隙間くっきり）
    for (let d = 0; d <= halfW; d++) {
      const y = tipY + Math.floor(d * 0.78);
      let topL = 4, topR = 3, botL = 2, botR = 1;
      if (glow > 0.65) { topL = 5; topR = 5; botL = 4; botR = 3; }
      else if (glow > 0.35) { topL = 5; topR = 4; botL = 3; botR = 2; }
      const xl = 11 - d;
      const xr = 12 + d;
      px(xl, y, GOLD[topL]);
      px(xl, y + 1, GOLD[botL]);
      px(xr, y, GOLD[topR]);
      px(xr, y + 1, GOLD[botR]);
    }
  }

  function scene(f) {
    const sweep = f / 24;
    const glowAt = c => Math.max(0, 1 - Math.abs(sweep - c) / 0.28);
    const lift = Math.sin((f / N) * Math.PI * 2) > 0.5 ? 0 : 1;

    // しっかり角度と間隔のある三連レベルアップ矢印
    chevron(15 + lift, 5, glowAt(0.18));
    chevron(10 + lift, 6, glowAt(0.46));
    chevron(5 + lift, 6, glowAt(0.74));

    // 両脇を駆け昇るオレンジ・金のスピード粒
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 3 : 20;
      const t = ((f + i * 18) % N) / N;
      const my = 19 - Math.round(t * 13);
      if (t > 0.08 && t < 0.88) {
        dot(side, my, t > 0.5 ? GOLD[3] : OR);
        if (my + 1 <= 20) dot(side, my + 1, GOLD[2]);
      }
    }

    // 頂上のシャープな閃光スターバースト
    const burst = f >= 16 && f <= 31 ? f - 16 : -1;
    const sy = 3 + lift;
    if (burst >= 0) {
      const r = [1, 2, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0][burst];
      if (r >= 1) {
        dot(11, sy, GOLD[5]); dot(12, sy, GOLD[5]);
        if (r === 2) {
          dot(10, sy, GOLD[3]); dot(13, sy, GOLD[3]);
          dot(9, sy, OR); dot(14, sy, OR);
          dot(11, sy - 1, GOLD[3]); dot(12, sy - 1, GOLD[3]);
          dot(11, sy + 1, OR); dot(12, sy + 1, OR);
        }
      }
    } else if (f % 6 < 3) {
      dot(11, sy, GOLD[3]); dot(12, sy, GOLD[4]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return level_up_chevron_badge_8bit;
},
function(){
const wooden_ice_sailboat_8bit = (() => {
  // 氷上を滑る赤い帆のアイスボート 12fps・36コマ（右向き）
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, pal[row[i]]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    R: "#e03a38", r: "#a31a2a", L: "#fa7c63", C: "#f7ecd5",
    M: "#c97438", m: "#8c4624", d: "#542616",
    S: "#d4e6f7", s: "#6e88a8", W: "#ffffff",
    G: "#f0c048", I: "#6ab6e0"
  };

  function scene(f) {
    const a = (f / N) * Math.PI * 2;
    const bob = Math.sin(a * 2) > 0.4 ? 0 : 1;
    const billow = Math.sin(a * 2) > 0.2 ? 1 : 0;
    const flap = Math.sin(a * 3) > 0 ? 1 : 0;

    // マスト先端の赤い吹き流し（左向きになびく）
    px(11, 3 + bob, pal.L);
    px(10, 3 + bob, pal.R);
    px(9, 3 + bob + flap, pal.R);
    px(8, 3 + bob + flap, pal.r);

    // 大きな赤いメインセイルと白い縁のジブセイル（右向き）
    art(5, 4 + bob, billow ? [
      "......LM...",
      ".....RRM...",
      "....RCRMC..",
      "...RRRM.RC.",
      "..rRRRM..RC",
      "..CCCCM..RC",
      ".rRRRRm..RR",
      ".rRRrrm...R",
      "rRRRRRm...C",
      "dmmmmmd...C",
      "......M...."
    ] : [
      "......LM...",
      ".....RRM...",
      ".....CRMC..",
      "....RRM.RC.",
      "...RRRM..RC",
      "...CCCM..RC",
      "..rRRRm..RR",
      "..rRrrm...R",
      ".rRRRRm...C",
      ".dmmmmd...C",
      "......M...."
    ], pal);

    // 細身の連続した木製船体と銀色スケートランナー
    art(3, 15 + bob, [
      "..dMMMMMMmMMMMMMG",
      "dMMMMMMMMMMMMMMGW",
      ".dmmmmmmmmmmmmmm.",
      "..sS......M..Ss..",
      ".sSS......SSSS...",
      "..........s......"
    ], pal);
    px(18, 18 + bob, pal.W);
    px(19, 17 + bob, pal.S);
    px(3, 18 + bob, pal.s);
    px(4, 19 + bob, pal.S);

    // 氷飛沫と滑走スピード線（すっきり細線）
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 18) % N) / N;
      const sx = 6 - Math.round(t * 4);
      const sy = 19 - Math.round(Math.sin(t * Math.PI) * 1.5);
      if (t < 0.7 && sx >= 2) dot(sx, sy, i === 0 ? pal.I : pal.W);
    }
    const lx = 18 - ((f * 2) % 14);
    if (lx >= 5 && lx <= 18) {
      dot(lx, 21, pal.I);
      if (lx + 1 <= 19) dot(lx + 1, 21, pal.S);
      if (lx + 2 <= 20) dot(lx + 2, 21, pal.I);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_ice_sailboat_8bit;
}
]);
