window.pixelBatch("6311-8bit",[
function(){
const crystal_stepping_tile_8bit = (() => {
  // 水晶の浮遊踏み石 8bit
  const S = 22;
  const PAL = {"d":"#1f4f80","m":"#3585b8","l":"#68c2e8","w":"#e8fcff"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = P[c]; if (v) px[yi * S + xi] = v;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) pt(x0 + i, y0 + j, c);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== "." && r[i] !== " ") pt(ox + i, oy + j, r[i]);
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.1) pt(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.02) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) pt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const drawFrame = function(frame) {
      const bob = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2));
      const y = 6 + bob;
      rect(7, 20, 8, 1, 'm');
      // Crystal underside
      paint([
        '.dmmmmmmmmmmmd.',
        '..dmmmmmmmmmd..',
        '...ddmmmmmdd...',
        '.....ddmdd.....',
        '.......d.......'
      ], 3, y + 5);
      // Hex top face
      paint([
        '....lllllll....',
        '..llwwwwwwwll..',
        '.llwwllllllwll.',
        '.lwwwwlwlwwwll.',
        '..lllllllllll..'
      ], 3, y);
      pt(10, y + 2, (Math.floor(frame / 12) & 1) ? 'w' : 'l');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crystal_stepping_tile_8bit;
},
function(){
const pleated_tartan_cape_8bit = (() => {
  // 格子柄のショートケープ 8bit
  const S = 22;
  const PAL = {"f":"#185239","d":"#0d3024","r":"#d9323e","g":"#f0c64e"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = P[c]; if (v) px[yi * S + xi] = v;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) pt(x0 + i, y0 + j, c);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== "." && r[i] !== " ") pt(ox + i, oy + j, r[i]);
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.1) pt(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.02) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) pt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const drawFrame = function(frame) {
      const w = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2));
      rect(7, 3, 8, 2, 'd'); rect(8, 5, 2, 2, 'g'); rect(12, 5, 2, 2, 'g');
      for (let y = 5; y <= 17; y++) {
        const hw = Math.round(4 + (y - 5) * 0.45);
        for (let x = 11 - hw; x <= 11 + hw; x++) {
          const c = (y > 16) ? 'g' : ((x % 4 === 0) || (y % 4 === 0)) ? 'r' : ((x + y) & 1 ? 'f' : 'd');
          pt(x + (y > 13 ? w : 0), y, c);
        }
      }
      pt(11, 6, 'g');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pleated_tartan_cape_8bit;
},
function(){
const iced_hojicha_latte_8bit = (() => {
  // 二層の冷たいほうじ茶ラテ 8bit
  const S = 22;
  const PAL = {"g":"#c8e4f5","w":"#fffcf5","m":"#e8dccd","t":"#945228","d":"#5e2e16","i":"#ffffff","s":"#634332"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = P[c]; if (v) px[yi * S + xi] = v;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) pt(x0 + i, y0 + j, c);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== "." && r[i] !== " ") pt(ox + i, oy + j, r[i]);
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.1) pt(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.02) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) pt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const drawFrame = function(frame) {
      const b = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2) * 0.7);
      line(11, 7, 15, 2, 's');
      for (let y = 5; y <= 19; y++) {
        const hw = y > 15 ? 4 : 5;
        for (let x = 11 - hw; x <= 11 + hw; x++) {
          if (y === 19) pt(x, y, 'g');
          else if (x === 11 - hw) pt(x, y, 'i');
          else if (x === 11 + hw) pt(x, y, 'g');
          else if (y < 7) pt(x, y, 'g');
          else if (y < 13) pt(x, y, x > 13 ? 'd' : 't');
          else pt(x, y, 'm');
        }
      }
      rect(8, 8 + b, 2, 2, 'i'); rect(12, 9 - b, 2, 2, 'i');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return iced_hojicha_latte_8bit;
},
function(){
const clockwork_tin_whale_8bit = (() => {
  // ぜんまい仕掛けのブリキ鯨 8bit
  const S = 22;
  const PAL = {"d":"#163b7a","b":"#3585e0","l":"#99d5ff","c":"#efe4d0","r":"#e03e44","k":"#1b1d2e"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = P[c]; if (v) px[yi * S + xi] = v;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) pt(x0 + i, y0 + j, c);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== "." && r[i] !== " ") pt(ox + i, oy + j, r[i]);
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.1) pt(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.02) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) pt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const drawFrame = function(frame) {
      const t = (frame % 36) / 36;
      const fl = Math.round(Math.sin(t * Math.PI * 4) * 1.4);
      const kw = Math.sin(t * Math.PI * 2) > 0 ? 2 : 1;
      // Red spinning wind-up key
      rect(9, 4, 2, 3, 'r'); rect(9 - kw, 2, kw * 2 + 2, 2, 'r');
      // Whale body + cream belly
      oval(8, 12, 6.2, 4.8, (x, y, u, v) => v > 0.25 ? 'c' : v < -0.45 ? 'l' : 'b');
      pt(5, 11, 'k'); pt(6, 11, 'c');
      // Flapping tail fluke
      line(14, 12, 17, 11 + fl, 'b');
      rect(17, 8 + fl, 2, 3, 'l'); rect(17, 12 + fl, 2, 3, 'd');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clockwork_tin_whale_8bit;
},
function(){
const archery_quiver_stand_8bit = (() => {
  // 競技アーチェリーの矢立て 8bit
  const S = 22;
  const PAL = {"b":"#2462bf","l":"#75b4eb","w":"#ffffff","d":"#3c4054","r":"#e03e44","y":"#f5cc2c","t":"#20b090","g":"#ffe478"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = P[c]; if (v) px[yi * S + xi] = v;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) pt(x0 + i, y0 + j, c);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== "." && r[i] !== " ") pt(ox + i, oy + j, r[i]);
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.1) pt(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.02) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) pt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const drawFrame = function(frame) {
      const sw = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2) * 0.6);
      // 3 colorful arrow fletchings
      line(8, 9, 6 + sw, 3, 'd'); pt(6 + sw, 2, 'g'); pt(5 + sw, 4, 'r');
      line(11, 9, 11, 2, 'd'); pt(11, 1, 'g'); pt(10, 4, 'y'); pt(12, 4, 'y');
      line(14, 9, 16 - sw, 3, 'd'); pt(16 - sw, 2, 'g'); pt(17 - sw, 4, 't');
      // Tripod legs
      line(8, 16, 5, 19, 'd'); line(14, 16, 17, 19, 'd');
      // Blue & white quiver
      rect(7, 9, 8, 10, 'b'); rect(7, 9, 2, 10, 'l');
      rect(7, 13, 8, 2, 'w'); rect(7, 9, 8, 1, 'w');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return archery_quiver_stand_8bit;
},
function(){
const amber_glass_suncatcher_8bit = (() => {
  // 琥珀ガラスの窓飾り 8bit
  const S = 22;
  const PAL = {"g":"#f5c242","d":"#9c6014","a":"#e87e1e","l":"#fff08a"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = P[c]; if (v) px[yi * S + xi] = v;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) pt(x0 + i, y0 + j, c);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== "." && r[i] !== " ") pt(ox + i, oy + j, r[i]);
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.1) pt(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.02) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) pt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const rx = Math.max(2, Math.round(Math.abs(Math.cos(t * Math.PI * 2)) * 5));
      pt(11, 2, 'g'); pt(11, 3, 'g');
      oval(11, 9, rx, 5.2, (x, y, u, v) => Math.hypot(u, v) > 0.68 ? 'g' : (u + v < 0 ? 'l' : 'a'));
      // Hanging teardrop amber gems
      rect(7, 15, 2, 2, 'a'); rect(10, 16, 2, 3, 'l'); rect(13, 15, 2, 2, 'a');
      if (Math.sin(t * 12) > 0) pt(18, 8, 'l'); else pt(4, 9, 'l');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return amber_glass_suncatcher_8bit;
},
function(){
const ceramic_ocarina_bird_8bit = (() => {
  // 小鳥形の陶器オカリナ 8bit
  const S = 22;
  const PAL = {"d":"#1f4f85","b":"#4e9be6","l":"#b2e4ff","c":"#fffcf2","y":"#f5be3e","k":"#1c2030","n":"#ff70a6"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = P[c]; if (v) px[yi * S + xi] = v;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) pt(x0 + i, y0 + j, c);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== "." && r[i] !== " ") pt(ox + i, oy + j, r[i]);
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.1) pt(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.02) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) pt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      const bob = Math.round(Math.sin(t * Math.PI * 2) * 0.7);
      line(3, 8 + bob, 7, 11 + bob, 'b'); line(4, 7 + bob, 7, 10 + bob, 'l');
      oval(10, 13 + bob, 5.5, 4.2, (x, y, u, v) => v > 0.35 ? 'c' : v < -0.35 ? 'l' : 'b');
      disc(14, 9 + bob, 3.0, 'b'); pt(13, 8 + bob, 'l');
      pt(15, 9 + bob, 'k'); rect(17, 9 + bob, 3, 2, 'y');
      pt(8, 13 + bob, 'k'); pt(11, 14 + bob, 'k');
      // Floating pink note
      const nu = Math.round(t * 3);
      pt(9, 4 - nu, 'n'); pt(10, 3 - nu, 'n'); pt(10, 2 - nu, 'n');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ceramic_ocarina_bird_8bit;
},
function(){
const raw_indigo_leaves_8bit = (() => {
  // 摘みたての藍の生葉束 8bit
  const S = 22;
  const PAL = {"d":"#0f3640","m":"#2d8585","l":"#5bb8a8","r":"#a8703b","b":"#2864c4","c":"#a8e8ff"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = P[c]; if (v) px[yi * S + xi] = v;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) pt(x0 + i, y0 + j, c);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== "." && r[i] !== " ") pt(ox + i, oy + j, r[i]);
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.1) pt(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.02) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) pt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const drawFrame = function(frame) {
      const t = (frame % 48) / 48;
      oval(7, 8, 2.5, 5, 'd'); oval(15, 8, 2.5, 5, 'm');
      oval(11, 7, 3.2, 5.5, (x, y, u) => u < 0 ? 'l' : 'm');
      rect(8, 12, 6, 2, 'r');
      line(10, 14, 8, 19, 'd'); line(11, 14, 11, 19, 'm'); line(12, 14, 14, 19, 'd');
      // Dripping indigo dewdrop
      const dy = Math.round(((t * 1.5) % 1) * 7);
      pt(5, 11 + dy, 'b'); pt(5, 10 + dy, 'c');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return raw_indigo_leaves_8bit;
},
function(){
const copper_tea_canister_8bit = (() => {
  // 鎚目模様の銅製茶筒 8bit
  const S = 22;
  const PAL = {"d":"#54221b","m":"#c9653c","l":"#ffcf9c","g":"#e6b83c","t":"#529c45","s":"#e8ffe0"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = P[c]; if (v) px[yi * S + xi] = v;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) pt(x0 + i, y0 + j, c);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== "." && r[i] !== " ") pt(ox + i, oy + j, r[i]);
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.1) pt(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.02) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) pt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const drawFrame = function(frame) {
      const t = (frame % 60) / 60;
      const lift = Math.round(Math.max(0, Math.sin(t * Math.PI * 2)) * 4);
      rect(6, 9, 10, 10, 'm'); rect(6, 9, 3, 10, 'l'); rect(14, 9, 2, 10, 'd');
      rect(7, 8, 8, 1, 'g'); rect(7, 7, 8, 1, 't');
      if (lift > 1) { pt(9, 5, 's'); pt(12, 4, 's'); }
      // Lifting lid
      rect(6, 6 - lift, 10, 3, 'm'); rect(6, 6 - lift, 3, 3, 'l'); rect(14, 6 - lift, 2, 3, 'd');
      rect(9, 5 - lift, 4, 1, 'g');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return copper_tea_canister_8bit;
},
function(){
const prism_star_burst_8bit = (() => {
  // 七色星の炸裂エフェクト 8bit
  const S = 22;
  const PAL = {"w":"#ffffff","r":"#ff425e","y":"#ffe44d","g":"#5cff78","c":"#48f0f0","b":"#3399ff","m":"#e85cff"};
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const P = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    P[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pt(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    const v = P[c]; if (v) px[yi * S + xi] = v;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) pt(x0 + i, y0 + j, c);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== "." && r[i] !== " ") pt(ox + i, oy + j, r[i]);
    }
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.1) pt(x, y, typeof c === "function" ? c(x, y) : c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.02) pt(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) pt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  const drawFrame = function(frame) {
      const t = (frame % 36) / 36;
      const e = 0.5 + 0.5 * Math.cos(t * Math.PI * 2);
      const r = Math.round(4 + e * 5);
      line(11, 11, 11 + r, 11, 'r'); line(11, 11, 11 - r, 11, 'c');
      line(11, 11, 11, 11 - r, 'y'); line(11, 11, 11, 11 + r, 'b');
      const d = Math.round(r * 0.72);
      line(11, 11, 11 + d, 11 - d, 'g'); line(11, 11, 11 - d, 11 + d, 'm');
      line(11, 11, 11 - d, 11 - d, 'w'); line(11, 11, 11 + d, 11 + d, 'y');
      disc(11, 11, 2.2, 'w');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return prism_star_burst_8bit;
}
]);
