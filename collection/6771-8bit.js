window.pixelBatch("6771-8bit",[
function(){
const cobblestone_bell_arch_8bit = (() => {
  // 小さな鐘が吊るされた石造り門 12fps・48コマ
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
        const sw = Math.sin(f * Math.PI * 2 / P * 2) > 0.3 ? 1 : Math.sin(f * Math.PI * 2 / P * 2) < -0.3 ? -1 : 0;
        const pal = { S: "#a89fb8", L: "#dbd4e6", D: "#6b647d", G: "#5cb344" };
        art(3, 3, [
          ".....GLLLLG.....",
          "...SSLLLLLLSS...",
          "..GSSSSSSSSSSG..",
          ".SSDD......DDSS.",
          ".SSG........GSS.",
          "DSS..........SSD",
          "DSS..........SSD",
          "DSS..........SSD",
          "GSD..........DSG",
          "DSS..........SSD",
          "DSS..........SSD",
          "DSS..........SSD",
          "DDD..........DDD",
          "DDD..........DDD"
        ], pal);
        // Swinging bronze bell
        rect(10 + sw, 6, 3, 3, "#d9a84c");
        rect(9 + sw, 8, 5, 2, "#b57e2c");
        px(11 + sw, 10, "#ffe875");
        if (sw !== 0) fx(16, 4, "#ffe875");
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
return cobblestone_bell_arch_8bit;
},
function(){
const frost_crystal_gauntlet_8bit = (() => {
  // 氷晶を宿した蒼銀の籠手装備 12fps・48コマ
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
          const pal = { B: "#5678a8", L: "#c4e0f7", D: "#2d436e", G: "#ffd45c", I: "#70dcff", W: "#ffffff" };
          art(3, 3, [
            "........WW.......",
            "...WI...II.......",
            "...II..IILL.L....",
            "..WII.BLLLLLLL...",
            "..IIBBBBLLLLLLB..",
            "...BBBBBBLLLLBB..",
            "...GGGBBBBLLBB...",
            "..BBGGGBBBGBB....",
            ".BBBBBBBBGGG.....",
            ".BBBBBBBBBBB.....",
            ".BBBBBBBBBB......",
            "..DDBBBBDD.......",
            "...DDDDDD........",
            "...DDDDDD........",
            "....DDDD........."
          ], pal);
        });
        const sf = (f % 16);
        fx(19, 4 + Math.floor(sf / 3), "#c4f6ff");
        fx(3, 17 - Math.floor(sf / 4), "#ffffff");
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
return frost_crystal_gauntlet_8bit;
},
function(){
const dandelion_puff_breeze_8bit = (() => {
  // 綿毛が飛ぶ白いタンポポ 12fps・48コマ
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
        // Stem & basal leaves
        line(9, 19, 9 + sw, 10, "#4ca63c");
        line(5, 18, 9, 19, "#65bd46");
        line(13, 18, 9, 19, "#378032");
        // Fluffy white dandelion puff
        ell(9 + sw, 8, 4.2, 4.2, "#eef3fa");
        px(8 + sw, 7, "#ffffff"); px(10 + sw, 7, "#ffffff");
        px(9 + sw, 8, "#8c6d42");
        // Flying seed drifting right & up
        const u = (f % 24) / 24;
        const fx0 = 14 + Math.round(u * 6);
        const fy0 = 7 - Math.round(u * 3);
        fx(fx0, fy0, "#ffffff");
        fx(fx0 - 1, fy0 + 1, "#d6e0ed");
        fx(fx0 + 1, fy0 + 1, "#d6e0ed");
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
return dandelion_puff_breeze_8bit;
},
function(){
const brass_caliper_gauge_8bit = (() => {
  // 精密に測る真鍮のノギス道具 12fps・48コマ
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
        const sl = Math.round((0.5 + 0.5 * Math.sin(f * Math.PI * 2 / P)) * 6);
        // Beam & left fixed jaw
        rect(3, 9, 17, 3, "#e0a52c");
        line(4, 9, 19, 9, "#fff4b0");
        rect(3, 6, 3, 12, "#d49424");
        for (let x = 7; x < 19; x += 2) px(x, 10, "#5e360a");
        // Sliding jaw
        rect(7 + sl, 6, 4, 12, "#ffd14d");
        rect(8 + sl, 10, 2, 1, "#4f2e08");
        px(9 + sl, 5, "#9e6618");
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
return brass_caliper_gauge_8bit;
},
function(){
const paper_crane_spirit_8bit = (() => {
  // 折り紙の鶴から生まれた小精霊 12fps・48コマ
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
        const pal = { R: "#d9323a", H: "#ff9e85", D: "#8f1826", Y: "#ffd65c", K: "#1a1324" };
        // Wing up/down
        if (up) {
          poly([[9,11],[12,4],[16,7],[12,12]], "#ff7866");
          px(12, 4, "#ffd65c");
        } else {
          poly([[9,12],[13,18],[16,15],[12,12]], "#b5222e");
        }
        // Tail
        poly([[13,12],[19,6],[17,13]], "#d9323a");
        // Body
        poly([[7,12],[11,9],[15,12],[11,16]], "#d9323a");
        px(11, 13, "#fff4d6");
        // Neck & cute head
        line(7, 12, 5, 7, "#d9323a");
        rect(5, 6, 3, 2, "#f75c4c");
        px(3, 7, "#ffd65c");
        px(6, 6, "#1a1324");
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
return paper_crane_spirit_8bit;
},
function(){
const violin_street_busker_8bit = (() => {
  // 街角で弾く赤いベレーの楽士 12fps・48コマ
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
        const bow = Math.sin(f * Math.PI * 2 / P * 2) > 0 ? 1 : -1;
        const pal = { R: "#d93238", S: "#ffd2b8", W: "#fff6eb", B: "#2f3a59", V: "#b35622", K: "#241926" };
        art(5, 3, [
          "...RRRRR....",
          "..RRRRRRR...",
          "...SSSSS....",
          "..KSSKSSK...",
          "...SSSSS....",
          ".VVVWWWWR...",
          "..RRRWWRR...",
          "..RRRRRRR...",
          "...BB.BB....",
          "...BB.BB....",
          "...KK.KK...."
        ], pal);
        // Violin & animated bow
        line(3, 8, 8, 9, "#bd5c24");
        line(11 + bow, 7, 12 + bow, 12, "#fff2c2");
        if (f % 16 < 10) fx(18, 6 - Math.floor((f % 16) / 3), "#ffd45c");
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
return violin_street_busker_8bit;
},
function(){
const volume_wave_speaker_8bit = (() => {
  // 音波が広がるスピーカーUI 12fps・36コマ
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
        const st = Math.floor((f % 36) / 9);
        const pal = { D: "#3d445c", M: "#6d7894", L: "#b8c4db" };
        art(3, 5, [
          "......LL..",
          ".....LMM..",
          "....LMMM..",
          "LLLLMMMM..",
          "MMMMMMMM..",
          "MMMMMMMM..",
          "DDDDDDDD..",
          "....DDDD..",
          ".....DDD..",
          "......DD.."
        ], pal);
        const c1 = st >= 0 ? "#69c2ff" : "#9baec9";
        const c2 = st >= 1 ? "#3694f0" : "#9baec9";
        const c3 = st >= 2 ? "#75d4ff" : "#9baec9";
        if (st >= 0) { px(14, 9, c1); px(14, 10, c1); px(14, 11, c1); }
        if (st >= 1) { px(16, 7, c2); px(17, 9, c2); px(17, 10, c2); px(17, 11, c2); px(16, 13, c2); }
        if (st >= 2) { px(19, 6, c3); px(20, 8, c3); px(20, 10, c3); px(20, 12, c3); px(19, 14, c3); }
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
return volume_wave_speaker_8bit;
},
function(){
const capybara_yuzu_soak_8bit = (() => {
  // ゆず湯につかるのんびりカピバラ 12fps・48コマ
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
        const dy = Math.sin(f * Math.PI * 2 / P) > 0 ? 1 : 0;
        const pal = { C: "#ad7444", D: "#754728", Y: "#ffd938", G: "#4b8c32", W: "#8fd4f5", L: "#d8f5ff", B: "#b86b35", K: "#251728" };
        // Water behind
        ell(12, 12, 8.2, 3.8, "#65b5e0");
        off(0, dy, () => {
          // Head & body
          ell(10, 10, 4.2, 3.6, "#ad7444");
          ell(7, 11, 2.2, 1.8, "#754728");
          px(9, 9, "#251728"); px(10, 9, "#251728");
          // Yuzu atop head!
          ell(10, 5, 2.0, 1.8, "#ffd938");
          px(10, 3, "#4b8c32");
        });
        // Wooden soaking tub front
        poly([[4,13],[20,13],[18,19],[6,19]], "#b86b35");
        line(4, 13, 20, 13, "#d8f5ff");
        line(5, 16, 19, 16, "#4a4354");
        steam(16, 9, 4, f, 0, P, "#f4f6ff");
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
return capybara_yuzu_soak_8bit;
},
function(){
const braided_pretzel_salt_8bit = (() => {
  // 岩塩きらめく焼きたてプレッツェル 12fps・48コマ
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
          const pal = { B: "#bd5c20", L: "#f0b054", D: "#783210", W: "#ffffff" };
          art(3, 5, [
            "..LLLB...BLLL..",
            ".LB..LB.BL..BL.",
            "LBB...BBB...BBL",
            "BB...DBBBD...BB",
            "BB..DBBLBBD..BB",
            ".BB..BB.BB..BB.",
            "..BBBB...BBBB..",
            "...BBBBBBBBB...",
            ".....DDDDD....."
          ], pal);
          px(5, 7, "#ffffff"); px(15, 7, "#ffffff"); px(11, 10, "#ffffff"); px(8, 12, "#ffffff");
        });
        steam(8, 5, 3, f, 0, P, "#f4f6ff");
        steam(15, 5, 3, f, 1, P, "#f4f6ff");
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
return braided_pretzel_salt_8bit;
},
function(){
const listening_cupped_ear_8bit = (() => {
  // 音に耳を澄ます丸い耳元 12fps・36コマ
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
        const st = Math.floor((f % 36) / 9);
        const pal = { S: "#f7bfa4", H: "#ffe8d9", D: "#a65446" };
        art(4, 4, [
          "..HHHSS...",
          ".HSSSSSS..",
          "HSSDDSSSD.",
          "HSSDDSSSD.",
          "HSSDDDDSS.",
          ".SSDDSSSD.",
          "..SSSDSS..",
          ".SSSSSSS..",
          "SSHSSSS...",
          "SS.SSSS...",
          ".SS.SS...."
        ], pal);
        // Incoming blue sound wave arcs
        if (st === 1 || st === 2) { px(16, 8, "#65c2ff"); px(15, 10, "#65c2ff"); px(16, 12, "#65c2ff"); }
        if (st === 0 || st === 1) { px(19, 7, "#3686e8"); px(18, 10, "#3686e8"); px(19, 13, "#3686e8"); }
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
return listening_cupped_ear_8bit;
}
]);
