window.pixelBatch("6751-8bit",[
function(){
const mini_espresso_moka_8bit = (() => {
  // 香り立つ銀色のマキネッタ 12fps・48コマ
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
        const pal = { S: "#9eb0cc", L: "#e6eef9", D: "#5a6882", B: "#2c2638", G: "#f7cc5c" };
        art(5, 4, [
          ".....BB.....",
          "...DDLLSS...",
          "..DDLLLLSD..",
          ".SSLLLLSSSD.",
          ".SDDLLLSSDBB",
          "..DDLLLSSDBB",
          "..SDLLLSSD.B",
          "..BBBBBBBB.B",
          "..DDLLSSDD.B",
          "..DDLLGSDD..",
          ".DDLLLLSSDD.",
          ".DDLLLLSSDD.",
          ".DDDDSSDDDD.",
          "..SSSSSSSS.."
        ], pal);
        steam(6, 5, 4, f, 0, P, "#f0f5ff");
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
return mini_espresso_moka_8bit;
},
function(){
const wooden_yoyo_red_star_8bit = (() => {
  // 星模様の赤い木製ヨーヨー 12fps・48コマ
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
        const drop = u < 0.5 ? Math.sin(u * Math.PI) : Math.sin((1 - u) * Math.PI);
        const yOff = Math.round(drop * 6);
        line(11, 2, 11, 8 + yOff, "#fff5e6");
        fx(11, 2, "#8f7e6a");
        const cy = 9 + yOff;
        off(0, yOff, () => {
          ell(12, 9, 4.2, 4.2, "#8f1826");
          ell(11, 9, 4.2, 4.2, "#d93238");
          px(9, 7, "#ff9e85"); px(10, 6, "#ff9e85");
          // Rotating crisp white star
          const s = (f % 12) < 6;
          px(11, 9, "#fffcf5");
          if (s) {
            px(11, 7, "#fffcf5"); px(11, 8, "#fffcf5"); px(11, 10, "#fffcf5"); px(11, 11, "#fffcf5");
            px(9, 9, "#fffcf5"); px(10, 9, "#fffcf5"); px(12, 9, "#fffcf5"); px(13, 9, "#fffcf5");
          } else {
            px(9, 7, "#fffcf5"); px(13, 7, "#fffcf5"); px(9, 11, "#fffcf5"); px(13, 11, "#fffcf5");
            px(10, 8, "#fffcf5"); px(12, 8, "#fffcf5"); px(10, 10, "#fffcf5"); px(12, 10, "#fffcf5");
          }
          px(11, 9, "#9e1c2b");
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
return wooden_yoyo_red_star_8bit;
},
function(){
const metal_hole_punch_blue_8bit = (() => {
  // 青い二つ穴の卓上パンチ 12fps・48コマ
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
        const down = (f >= 10 && f < 22) ? 1 : 0;
        const pal = { B: "#2b67c4", L: "#8cc8ff", D: "#1d3d7a", K: "#2c283d", S: "#c2cee0", W: "#fffcf5" };
        // Falling white confetti chip
        if (f >= 14 && f < 28) {
          const cf = Math.floor((f - 14) / 3);
          if (16 + cf <= 21) { fx(8, 16 + cf, "#fffcf5"); fx(14, 16 + cf, "#fffcf5"); }
        }
        // Lever
        art(3, 4 + down * 2, [
          ".LLLLLLLLLL...",
          "BBBBBBBBBBBB..",
          "DDDDDDDDDBBB..",
          "........DBBSB."
        ], pal);
        // Pins
        rect(7, 8 + down, 2, 4, "#c2cee0");
        rect(13, 8 + down, 2, 4, "#c2cee0");
        // Arch base
        art(3, 11, [
          ".LLLLLLLLLLLLL..",
          "BBBBBBBBBBBBBB..",
          "KKKKKKKKKKKKKKK.",
          "KKKKKKKKKKKKKKK."
        ], pal);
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
return metal_hole_punch_blue_8bit;
},
function(){
const folded_wood_step_stool_8bit = (() => {
  // 折りたたみ式の木製踏み台 12fps・48コマ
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
        const dy = Math.sin(f * Math.PI * 2 / P * 2) > 0.4 ? -1 : 0;
        const pal = { L: "#f5cf93", M: "#c7894c", D: "#854c24", G: "#ffd45c" };
        off(0, dy, () => {
          art(4, 5, [
            "..LLLLLLLLLLLL..",
            ".MMMMMD..DMMMMM.",
            ".DDMMMMMMMMMMDD.",
            "..MMLM....MLMM..",
            "..MLM......MLM..",
            "..MDM.M..M.MDM..",
            "..MGMMMMMMMMGM..",
            ".MMLMMMMMMMMMLM.",
            ".MDMDDDDDDDDMDM.",
            ".MLM........MLM.",
            ".MM..........MM.",
            "MM............MM",
            "DD............DD"
          ], pal);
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
return folded_wood_step_stool_8bit;
},
function(){
const glass_petri_culture_8bit = (() => {
  // 色とりどり模様のガラスシャーレ 12fps・48コマ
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
        const beat = Math.sin(f * Math.PI * 2 / P * 2) > 0;
        ell(12, 13, 8.2, 5.8, "#8cb5d4");
        ell(12, 11, 8.2, 5.6, "#b8e6d8");
        ell(12, 11, 6.8, 4.4, "#d8f5ea");
        // Pink & teal pulsing colonies
        ell(8, 11, beat ? 2 : 1.5, 1.5, "#36a89c");
        ell(14, 10, beat ? 1.5 : 2, 1.5, "#e85a8f");
        ell(12, 13, 1.5, 1.2, "#f09b4a");
        px(16, 12, "#2e948e");
        // Glass rim highlight
        line(6, 8, 11, 6, "#ffffff");
        line(5, 10, 6, 8, "#eefaff");
        line(18, 9, 19, 11, "#dcf2ff");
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
return glass_petri_culture_8bit;
},
function(){
const pocket_label_maker_8bit = (() => {
  // テープが出てくる携帯ラベル機 12fps・48コマ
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
        const ext = Math.floor((f % 36) / 6); // 0..5
        const tLen = 2 + ext;
        rect(14, 5, Math.min(7, tLen), 4, "#ffd44c");
        for (let x = 15; x < 14 + Math.min(7, tLen); x += 2) px(x, 7, "#251728");
        const pal = { W: "#f5f8fc", S: "#c4d0e0", D: "#7c8ca8", T: "#75b8a8", B: "#3a78d4", R: "#e85656" };
        art(4, 3, [
          "BBBB......",
          "WWWWWWWWWS",
          "WTTTTTTWWS",
          "WTTTTTTWWS",
          "WWWWWWWWWS",
          "WDWDWDWDWS",
          "WDWDWDWRWS",
          "WDWDWDWDWS",
          "WBBBBBBWWS",
          "WBBBBBBWWS",
          "SSSSSSSSSS"
        ], pal);
        if (Math.floor(f / 6) % 2 === 0) px(6, 6, "#1f423d");
        px(8, 6, "#1f423d");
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
return pocket_label_maker_8bit;
},
function(){
const vintage_red_fire_box_8bit = (() => {
  // 街角の赤いレトロ火災報知柱 12fps・48コマ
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
        const lit = (f % 16) < 8;
        if (lit) { fx(7, 4, "#ffe866"); fx(16, 4, "#ffe866"); }
        const pal = { R: "#d93038", H: "#ff9e85", D: "#8a1626", W: "#fff4d6", B: "#322c42", L: "#ff5c4c", Y: "#fff29e" };
        art(7, 3, [
          "...LL...",
          "...YY...",
          "..BBBB..",
          ".HRRRRD.",
          "HRRRRRRD",
          ".RRWWRD.",
          ".RRWRRD.",
          ".RRRRRD.",
          ".DDDDDD.",
          "...BB...",
          "...BB...",
          "...BB...",
          "...BB...",
          "..BBBB..",
          ".BBBBBB."
        ], pal);
        if (!lit) rect(10, 3, 2, 2, "#9e1c2b");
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
return vintage_red_fire_box_8bit;
},
function(){
const terraced_rice_paddies_8bit = (() => {
  // 水を張った緑の棚田風景 12fps・48コマ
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
        const pal = { S: "#6bb1ed", C: "#ffffff", M: "#4b7d94", G: "#58a83b", L: "#9fe052", W: "#66b8e8", A: "#e6f8ff" };
        const sh = (f % 24) < 12 ? 0 : 1;
        art(3, 3, [
          ".SSSSSSSSSSSSSS.",
          "SSCCSSSSSSSCCCCS",
          "SSMMSSSSMMSSMMSS",
          "GGLLLLGGLLLLGGGG",
          "WWAAWWAAWWWWWWAA",
          "GGGGLLLLGGGGLLLL",
          "WWWWWAAWWWWWAAWW",
          "LLLLGGGGLLLLGGGG",
          "AWWWWWWWAAWWWWWW",
          "GGGGGGLLLLGGGGGG",
          "WWWAAWWWWWAAWWWW",
          "LLLLGGGGLLLLGGGG",
          "WWWWWWWWAAWWWWWW",
          ".GGGGGGGGGGGGGG."
        ], pal);
        if (sh) { px(6, 7, "#e6f8ff"); px(14, 11, "#e6f8ff"); }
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
return terraced_rice_paddies_8bit;
},
function(){
const sandstone_arch_bridge_8bit = (() => {
  // 砂岩の自然なアーチ岩地形 12fps・48コマ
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
        const pal = { L: "#f5b878", M: "#d4733e", D: "#8a3824", S: "#f2cc8c" };
        art(3, 5, [
          "....LLLLLLLM....",
          "..LLLMMMMMMMML..",
          ".LLMMMMMMMMMMMD.",
          ".LMMMDMMMMDMMMM.",
          "LMMM..DDDD..MMMD",
          "LMM..........MMD",
          "LMM..........MMD",
          "LMD..........DMD",
          "MMD..........DDD",
          "MMD..........DDD",
          "SSS..........SSS"
        ], pal);
        const sx = 6 + (f % 12);
        fx(sx, 11 + (f % 2), "#ffe6a0");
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
return sandstone_arch_bridge_8bit;
},
function(){
const striped_rain_poncho_8bit = (() => {
  // 雨粒弾く黄色いレインポンチョ 12fps・48コマ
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
        const pal = { L: "#fff082", Y: "#ffd438", A: "#d48d17", K: "#3a2840", B: "#65b0f5" };
        art(3, 3, [
          "......LLLL......",
          ".....LYYYYA.....",
          ".....LKYYKA.....",
          ".....LKKKK......",
          "....LYYYYYYA....",
          "...LYYYYYYYYA...",
          "...LAAAAAAAAA...",
          "..LYYYYYYYYYYA..",
          "..LAAAAAAAAAA...",
          ".LYYYYYYYYYYYYA.",
          ".LYYYYYYYYYYYYA.",
          ".LAAAAAAAAAAAAA.",
          "LYYYYYYYYYYYYYYA",
          ".YY..YY..YY..YY."
        ], pal);
        const d1 = 7 + (f % 10);
        const d2 = 7 + ((f + 5) % 10);
        if (d1 < 18) fx(6, d1, "#8ce0ff");
        if (d2 < 18) fx(17, d2, "#8ce0ff");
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
return striped_rain_poncho_8bit;
}
]);
