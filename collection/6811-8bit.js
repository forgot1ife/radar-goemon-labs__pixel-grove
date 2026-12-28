window.pixelBatch("6811-8bit",[
function(){
const desk_ultrasonic_mist_8bit = (() => {
  // 柔らかな霧を出す卓上加湿器 12fps・48コマ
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
        ell(12, 15, 5.8, 5.6, "#eef4fa");
        ell(12, 19, 4.8, 1.5, "#c48a52");
        line(7, 16, 17, 16, (f % 24 < 12) ? "#80d8ff" : "#5cb8f5");
        px(10, 12, "#ffffff");
        line(10, 9, 14, 9, "#8faad4");
        steam(12, 8, 5, f, 0, P, "#f5faff");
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
return desk_ultrasonic_mist_8bit;
},
function(){
const wooden_marbles_maze_8bit = (() => {
  // 玉が転がる木製迷路ゲーム板 12fps・48コマ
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
        const tilt = Math.sin(u * Math.PI * 2) > 0.3 ? 1 : 0;
        rect(4, 5 + tilt, 16, 14, "#d99d62");
        rect(6, 7 + tilt, 12, 10, "#ebd49e");
        line(6, 10 + tilt, 14, 10 + tilt, "#7d4924");
        line(10, 13 + tilt, 18, 13 + tilt, "#7d4924");
        const mx = u < 0.5 ? 7 + Math.round(u * 20) : 17 - Math.round((u - 0.5) * 20);
        const my = u < 0.5 ? 8 + tilt : 15 + tilt;
        ell(mx, my, 1.4, 1.4, "#dce6f5");
        px(mx - 1, my - 1, "#ffffff");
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
return wooden_marbles_maze_8bit;
},
function(){
const pastel_binder_clip_set_8bit = (() => {
  // パステル色のダブルクリップ 12fps・48コマ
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
        const up = Math.sin(f * Math.PI * 2 / P * 2) > 0;
        // Wire lever handle
        line(9, 10, 9, up ? 4 : 15, "#b2c2db");
        line(14, 10, 14, up ? 4 : 15, "#b2c2db");
        line(9, up ? 4 : 15, 14, up ? 4 : 15, "#ffffff");
        // Mint triangular body
        poly([[5,19],[9,10],[14,10],[18,19]], "#5cc2a9");
        line(6, 18, 17, 18, "#d8fff2");
        line(9, 12, 7, 17, "#9be8d2");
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
return pastel_binder_clip_set_8bit;
},
function(){
const woven_wicker_laundry_8bit = (() => {
  // 蓋付きの丸い籐編みバスケット 12fps・48コマ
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
        const op = (f >= 12 && f < 28) ? 1 : 0;
        poly([[5,9],[18,9],[16,19],[7,19]], "#c78846");
        for (let y = 11; y <= 17; y += 2) line(6, y, 17, y, "#7d4a22");
        for (let x = 8; x <= 16; x += 3) px(x, 12, "#f7d9a3");
        // Lid tilting slightly
        off(0, -op * 2, () => {
          ell(11.5, 8, 6.8, 2.2, "#e6b46e");
          px(11, 5, "#7d4a22");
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
return woven_wicker_laundry_8bit;
},
function(){
const magnetic_compass_needle_8bit = (() => {
  // 赤白針が回る透明コンパス 12fps・48コマ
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
        const a = -Math.PI / 2 + Math.sin(f * Math.PI * 2 / P) * 0.45;
        ell(12, 12, 7.6, 7.6, "#ffd452");
        ell(12, 12, 5.8, 5.8, "#f5f0e2");
        px(12, 3, "#ffd452");
        const nx = Math.round(Math.cos(a) * 4), ny = Math.round(Math.sin(a) * 4);
        line(12, 12, 12 + nx, 12 + ny, "#e0343a");
        line(12, 12, 12 - nx, 12 - ny, "#b8c7de");
        px(12, 12, "#b5781b");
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
return magnetic_compass_needle_8bit;
},
function(){
const pocket_voice_recorder_8bit = (() => {
  // 赤い録音灯が点く小型録音機 12fps・36コマ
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
        const rec = (f % 12) < 7;
        rect(7, 4, 9, 3, "#3d445c");
        rect(6, 7, 11, 13, "#b2c2db");
        rect(8, 9, 7, 5, "#1a2433");
        const h = (f % 6) < 3 ? 2 : 4;
        line(10, 12 - Math.floor(h / 2), 10, 12, "#80f0ff");
        line(12, 10, 12, 13, "#40b8e8");
        px(15, 8, rec ? "#ff3b47" : "#6e1824");
        ell(11, 16, 1.5, 1.5, "#c92e36");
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
return pocket_voice_recorder_8bit;
},
function(){
const stone_drinking_fountain_8bit = (() => {
  // ライオン口の古い石造り水場 12fps・36コマ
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
        const flow = (f % 6) < 3;
        rect(7, 3, 9, 10, "#a8a1bd");
        ell(11.5, 7, 3.0, 3.0, "#d8d2e6");
        px(11, 8, "#251728");
        ell(11.5, 16, 7.2, 3.2, "#9992ad");
        ell(11.5, 15, 5.6, 2.0, "#2d75bd");
        line(11, 9, 11, 15, flow ? "#ffffff" : "#80d8ff");
        px(10, 15, "#b8f0ff"); px(13, 15, "#b8f0ff");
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
return stone_drinking_fountain_8bit;
},
function(){
const bamboo_forest_path_8bit = (() => {
  // 青竹が連なる静かな小径風景 12fps・48コマ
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
        const pal = { L: "#a6e09e", G: "#5ca652", B: "#8fd95c", D: "#2a5c24", S: "#d8d1c2" };
        art(3, 3, [
          ".BLLLLLLLLLLLLB.",
          "BBLGGLLLLLLGGLBB",
          "BGLGGLLLLLLGGLGB",
          "DGLGGLLLLLLGGLGD",
          "BGLGGLLLLLLGGLGB",
          "BGLGGLLSSLLGGLGB",
          "BGLGGLLSSLLGGLGB",
          "DGLGGSSSSSSGGLGD",
          "BGLGGSSSSSSGGLGB",
          "BGLGSSSSSSSSGLGB",
          ".BBGSSSSSSSSGBB."
        ], pal);
        if (sw) { px(8, 5, "#e0ffad"); px(14, 6, "#e0ffad"); }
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
return bamboo_forest_path_8bit;
},
function(){
const wooden_suspension_plank_8bit = (() => {
  // ロープで繋がる吊り橋の木板足場 12fps・48コマ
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
        line(3, 6, 11, 9 + sw, "#deb976");
        line(11, 9 + sw, 20, 6, "#deb976");
        for (const x of [6, 11, 16]) {
          line(x, 8 + sw, x, 14 + sw, "#ad8547");
          rect(x - 1, 14 + sw, 3, 3, "#bd743c");
          px(x - 1, 14 + sw, "#f5cc90");
        }
        line(3, 13, 20, 13, "#ad8547");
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
return wooden_suspension_plank_8bit;
},
function(){
const ribbed_knit_leg_warmer_8bit = (() => {
  // あたたかリブ編みの毛糸レッグウォーマー 12fps・48コマ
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
        const b1 = (f % 24) < 12 ? 0 : 1;
        const b2 = 1 - b1;
        const one = (cx, dy) => {
          off(0, dy, () => {
            rect(cx, 4, 6, 3, "#fff6e5");
            rect(cx, 7, 6, 8, "#e0343a");
            line(cx, 11, cx + 5, 11, "#fff6e5");
            px(cx + 2, 10, "#fff6e5"); px(cx + 3, 12, "#fff6e5");
            rect(cx, 15, 6, 3, "#fff6e5");
          });
        };
        one(4, b1);
        one(13, b2);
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
return ribbed_knit_leg_warmer_8bit;
}
]);
