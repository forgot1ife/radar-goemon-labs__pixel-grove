window.pixelBatch("6801-8bit",[
function(){
const sunstone_crown_circlet_8bit = (() => {
  // 太陽石が輝く黄金サークレット 12fps・48コマ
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
        const fl = (f % 24) < 6;
        // Gold band arc
        line(4, 13, 7, 15, "#e0a52c");
        line(7, 15, 15, 15, "#ffd452");
        line(15, 15, 18, 13, "#e0a52c");
        line(5, 12, 8, 9, "#ffd452");
        line(17, 12, 14, 9, "#ffd452");
        poly([[9,10],[11,6],[13,10]], "#ffd452");
        // Sunstone gem
        ell(11, 13, 2.8, 3.2, "#f2651c");
        px(10, 12, "#fff49e");
        if (fl) { fx(11, 9, "#fff49e"); fx(11, 17, "#fff49e"); fx(7, 13, "#fff49e"); fx(15, 13, "#fff49e"); }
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
return sunstone_crown_circlet_8bit;
},
function(){
const sprouting_acorn_oak_8bit = (() => {
  // 小さな芽が出た元気などんぐり 12fps・48コマ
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
        const sw = Math.sin(f * Math.PI * 2 / P * 2) > 0.3 ? 1 : 0;
        // Sprout twin leaves
        line(11, 9, 11 + sw, 6, "#378532");
        ell(8 + sw, 6, 2.6, 1.5, "#65c244");
        ell(14 + sw, 6, 2.6, 1.5, "#a8ed66");
        // Acorn nut & textured cap
        ell(11, 15, 4.6, 4.6, "#bd6c30");
        px(9, 13, "#f7cc8c");
        ell(11, 11, 5.2, 2.5, "#613a20");
        px(9, 10, "#ad7446"); px(13, 10, "#ad7446");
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
return sprouting_acorn_oak_8bit;
},
function(){
const leather_belt_punch_tool_8bit = (() => {
  // 回転刃の革用穴あけポンチ道具 12fps・48コマ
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
        const sq = (f % 16) < 6 ? 1 : 0;
        // Red grips
        line(11, 11, 19, 7 + sq, "#e0343a");
        line(11, 12, 19, 8 + sq, "#ff877a");
        line(11, 13, 19, 17 - sq, "#d93038");
        // Steel jaws
        rect(7, 10, 5, 4, "#a8b8d4");
        px(10, 12, "#ffd452");
        // Turret head spinning
        ell(6, 8, 3.0, 3.0, "#c2cee0");
        const b = (f % 12) < 6;
        px(6, b ? 5 : 11, "#251728");
        px(b ? 3 : 9, 8, "#251728");
        px(6, 8, "#ffd452");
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
return leather_belt_punch_tool_8bit;
},
function(){
const star_pillow_dreamling_8bit = (() => {
  // 星枕を抱えた眠り小雲魔物 12fps・48コマ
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
        const dy = Math.sin(f * Math.PI * 2 / P) > 0 ? 0 : 1;
        off(0, dy, () => {
          // Fluffy pale-blue cloud body
          ell(11, 12, 6.2, 4.6, "#d8ecff");
          ell(7, 13, 2.8, 2.5, "#adcbf0");
          ell(15, 13, 2.8, 2.5, "#adcbf0");
          // Nightcap
          poly([[7,8],[13,7],[16,3]], "#4c63c4");
          px(17, 4, "#ffffff");
          // Sleepy eyes & pink cheeks
          px(8, 11, "#323d66"); px(14, 11, "#323d66");
          px(7, 12, "#ffa6c2"); px(15, 12, "#ffa6c2");
          // Golden star pillow hugged tight!
          ell(11, 15, 3.6, 3.2, "#ffd64c");
          px(10, 14, "#fffbd6");
        });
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
return star_pillow_dreamling_8bit;
},
function(){
const lantern_night_watchman_8bit = (() => {
  // 提灯を掲げる優しい夜回り番 12fps・48コマ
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
        const sw = Math.sin(f * Math.PI * 2 / P) > 0.3 ? 1 : 0;
        const pal = { N: "#25305c", L: "#3e508f", S: "#ffd2b8", O: "#ffb038", Y: "#fff09e", G: "#9e6a32", K: "#241d2e" };
        art(4, 3, [
          "..NNNNN..",
          ".NNNNNNN.",
          "..SSSSS..",
          "..KSKSK..",
          "...SSS...",
          "..LLLLL..",
          ".NLLNLLN.",
          ".NGGGGGN.",
          ".NNNNNNN.",
          ".NNNNNNN.",
          "..KK.KK.."
        ], pal);
        // Extended arm & warm swaying lantern
        line(11, 9, 16, 7, "#3e508f");
        line(16, 8, 16 + sw, 10, "#251728");
        ell(16 + sw, 13, 2.5, 3.0, "#ffb038");
        px(16 + sw, 13, "#fff8d6");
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
return lantern_night_watchman_8bit;
},
function(){
const download_tray_arrow_8bit = (() => {
  // トレイへ降りるダウンロードUI 12fps・36コマ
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
        const u = (f % 36) / 36;
        const dy = u < 0.55 ? Math.round((u / 0.55) * 4) : 4 - Math.round((u - 0.55) / 0.45 * 4);
        const done = u >= 0.5 && u < 0.85;
        // Blue receiving tray
        poly([[4,13],[6,13],[6,16],[17,16],[17,13],[19,13],[19,19],[4,19]], "#2b6cd1");
        line(7, 18, 16, 18, done ? "#4fe87a" : "#80c8ff");
        // White down arrow
        off(0, dy, () => {
          rect(10, 4, 3, 5, done ? "#b8ffce" : "#ffffff");
          poly([[7,9],[16,9],[11.5,13]], done ? "#5fe88a" : "#ffffff");
        });
        if (done) { fx(5, 8, "#5fe88a"); fx(18, 8, "#5fe88a"); }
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
return download_tray_arrow_8bit;
},
function(){
const fennec_fox_big_ears_8bit = (() => {
  // 大きな耳を動かすフェネック狐 12fps・48コマ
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
        const tw = Math.sin(f * Math.PI * 2 / P * 2) > 0.3 ? 1 : 0;
        // Giant ears
        poly([[8,9],[3 + tw,3],[10,8]], "#e8c499");
        px(6, 6, "#e89c8a");
        poly([[15,9],[20 - tw,3],[13,8]], "#e8c499");
        px(17, 6, "#e89c8a");
        // Head & seated body
        ell(11, 11, 4.2, 3.2, "#e8c499");
        px(9, 11, "#1e1626"); px(13, 11, "#1e1626");
        px(11, 12, "#251728");
        ell(11, 17, 3.8, 3.2, "#fff5e6");
        // Curved tail
        line(14, 17, 18, 14, "#e8c499");
        px(18, 13, "#4a3326");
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
return fennec_fox_big_ears_8bit;
},
function(){
const sesame_mochi_skewer_8bit = (() => {
  // 黒ごま香る丸い串団子 12fps・48コマ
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
        const dy = Math.sin(f * Math.PI * 2 / P * 2) > 0 ? 0 : 1;
        off(0, dy, () => {
          line(4, 19, 19, 4, "#d9a05c");
          for (const [cx, cy] of [[8,15],[12,11],[16,7]]) {
            ell(cx, cy, 2.8, 2.6, "#fffdf5");
            ell(cx, cy - 1, 2.6, 1.8, "#2a2638");
            px(cx - 1, cy - 1, "#827c99");
          }
        });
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
return sesame_mochi_skewer_8bit;
},
function(){
const wink_star_eye_spark_8bit = (() => {
  // 星が弾けるキラキラの瞳 12fps・48コマ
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
        const blink = f >= 28 && f <= 36;
        px(5, 18, "#ff99b8"); px(18, 18, "#ff99b8");
        if (!blink) {
          ell(12, 12, 7.6, 5.8, "#f5f7ff");
          ell(12, 12, 4.4, 4.4, "#266cd9");
          ell(12, 12, 2.1, 2.3, "#14102b");
          px(10, 10, "#ffffff");
          px(12, 14, "#ffe866");
          line(5, 8, 18, 8, "#1a1524");
          px(19, 7, "#1a1524");
          px(4, 7, "#1a1524");
        } else {
          line(5, 12, 18, 12, "#1a1524");
          line(6, 11, 17, 11, "#1a1524");
        }
        fx(20, 5, "#ffe866");
        if (blink) { fx(19, 5, "#ffe866"); fx(21, 5, "#ffe866"); fx(20, 4, "#ffe866"); }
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
return wink_star_eye_spark_8bit;
},
function(){
const herbal_tea_capsule_jar_8bit = (() => {
  // 草色カプセルの白い薬小瓶 12fps・48コマ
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
        const sh = Math.sin(f * Math.PI * 2 / P) > 0.3 ? 1 : 0;
        // White pill bottle
        rect(4, 4, 8, 3, "#37853d");
        rect(3, 7, 10, 12, "#eef3fa");
        rect(3, 11, 10, 5, "#66c25e");
        px(8, 13, "#fffcf5");
        line(4, 8, 4, 18, "#ffffff");
        // Rolling herbal capsule
        rect(15 + sh, 14, 3, 4, "#37853d");
        rect(15 + sh, 16, 3, 2, "#ffffff");
        if (f % 18 < 6) fx(18, 11, "#d8ffc2");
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
return herbal_tea_capsule_jar_8bit;
}
]);
