window.pixelBatch("6301-8bit",[
function(){
const braided_side_tail_8bit = (() => {
  // 肩に垂れる横三つ編み 8bit
  const S = 22;
  const PAL = {"d":"#4a2623","b":"#945238","l":"#e29f6e","r":"#e24646","s":"#b22936","h":"#ff8a7a"};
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
      const sw = Math.round(Math.sin((frame % 36) / 36 * Math.PI * 2));
      paint([
        '.llb....',
        'blllb...',
        'bllbbb..',
        '.dbbllb.',
        '..bbllb.',
        '..dbbll.',
        '...bblb.',
        '...dbbl.',
        '....bbl.',
        '....dbb.'
      ], 2, 2);
      paint(['.r.h.', 'rhrsr', '.rsr.'], 9 + sw, 11);
      paint(['bb', 'lb', 'b.'], 11 + sw, 14);
      pt(12 + sw, 17, 'b'); pt(13 + sw, 18, 'd');
      pt(12 + sw, 15, 'r'); pt(10 + sw, 15, 's');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return braided_side_tail_8bit;
},
function(){
const reflex_pinwheel_8bit = (() => {
  // 神経検査の歯車ピン輪 8bit
  const S = 22;
  const PAL = {"d":"#3c455c","m":"#8596b8","l":"#d0e0f2","w":"#ffffff"};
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
      const a = (frame % 24) / 24 * Math.PI * 2;
      line(3, 18, 13, 8, 'm'); line(3, 17, 12, 8, 'l'); line(4, 18, 13, 9, 'd');
      disc(3, 18, 1.2, 'd'); pt(2, 17, 'w');
      const cx = 14, cy = 7;
      for (let i = 0; i < 8; i++) {
        const th = a + i * Math.PI / 4;
        const tx = Math.round(cx + Math.cos(th) * 5.2), ty = Math.round(cy + Math.sin(th) * 5.2);
        pt(tx, ty, i % 2 === 0 ? 'w' : 'l');
        line(cx, cy, cx + Math.cos(th) * 3.5, cy + Math.sin(th) * 3.5, 'm');
      }
      disc(cx, cy, 2.5, (x, y) => x < cx ? 'l' : 'd');
      pt(cx, cy, 'd'); pt(cx - 1, cy - 1, 'w');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return reflex_pinwheel_8bit;
},
function(){
const mini_rice_steamer_8bit = (() => {
  // 二段の電気蒸し器 8bit
  const S = 22;
  const PAL = {"b":"#bcc7d6","w":"#ffffff","g":"#7faed0","c":"#d8f0ff","d":"#526078","l":"#28c460","f":"#f5cb7f","v":"#86d658"};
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
      const st = Math.round(t * 2) % 2;
      // Base + green power LED
      rect(4, 16, 14, 3, 'w'); rect(4, 18, 14, 1, 'b'); rect(5, 19, 2, 1, 'd'); rect(15, 19, 2, 1, 'd');
      pt(13, 17, Math.sin(t * Math.PI * 6) > 0 ? 'l' : 'd'); pt(8, 17, 'd');
      // Two clear tiers with steamed buns/greens inside
      rect(4, 11, 14, 5, 'g'); rect(5, 11, 12, 4, 'c'); rect(6, 13, 3, 2, 'v'); rect(12, 13, 3, 2, 'v');
      rect(4, 11, 14, 1, 'b');
      rect(4, 6, 14, 5, 'g'); rect(5, 6, 12, 4, 'c'); rect(6, 8, 3, 2, 'f'); rect(12, 8, 3, 2, 'f');
      rect(4, 6, 14, 1, 'b'); rect(3, 8, 1, 2, 'b'); rect(18, 8, 1, 2, 'b'); rect(3, 13, 1, 2, 'b'); rect(18, 13, 1, 2, 'b');
      // Lid & handle + steam puffs
      oval(11, 6, 6.5, 2.2, (x, y, u) => u < 0 ? 'w' : 'c'); rect(9, 3, 4, 1, 'd');
      pt(7 + st, 2, 'w'); pt(13 - st, 2, 'c');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mini_rice_steamer_8bit;
},
function(){
const wooden_marbles_run_8bit = (() => {
  // 木製ビー玉からくり坂 8bit
  const S = 22;
  const PAL = {"w":"#ba7840","d":"#6e3c20","l":"#f0c482","b":"#2872d6","c":"#8ad4ff","g":"#ffdc5c"};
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
      rect(3, 3, 2, 16, 'd'); rect(17, 3, 2, 16, 'd'); rect(3, 18, 16, 2, 'd');
      line(3, 4, 17, 8, 'w'); line(3, 3, 17, 7, 'l');
      line(18, 9, 4, 13, 'w'); line(18, 8, 4, 12, 'l');
      line(3, 14, 16, 17, 'w'); line(3, 13, 16, 16, 'l');
      rect(16, 15, 3, 3, 'g');
      let mx, my;
      if (t < 0.33) { const u = t / 0.33; mx = 4 + u * 13; my = 2 + u * 4; }
      else if (t < 0.66) { const u = (t - 0.33) / 0.33; mx = 17 - u * 13; my = 7 + u * 4; }
      else { const u = (t - 0.66) / 0.34; mx = 4 + u * 12; my = 12 + u * 3; }
      disc(mx, my, 1.4, 'b'); pt(mx - 1, my - 1, 'c');
      if (t > 0.85) pt(19, 13, 'g');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_marbles_run_8bit;
},
function(){
const brass_ruler_bookmark_8bit = (() => {
  // 真鍮の定規しおり 8bit
  const S = 22;
  const PAL = {"d":"#8a5614","m":"#dda232","l":"#fff2a6","r":"#de3e44","s":"#8a1c28"};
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
      const sh = Math.round(t * 14);
      const sw = Math.round(Math.sin(t * Math.PI * 2));
      for (let i = 0; i < 15; i++) {
        const x = 3 + i, y = 18 - i;
        const c = (i === sh || i === sh + 1) ? 'l' : 'm';
        pt(x, y, c); pt(x + 1, y, 'd'); pt(x, y - 1, i % 3 === 0 ? 'd' : c); pt(x + 1, y + 1, 'd');
      }
      pt(16, 4, 'd');
      // Red tassel hanging
      line(16, 5, 18 + sw, 9, 'r');
      rect(17 + sw, 9, 2, 4, 'r'); pt(19 + sw, 11, 's'); pt(17 + sw, 13, 's');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_ruler_bookmark_8bit;
},
function(){
const bentwood_coat_stand_8bit = (() => {
  // 曲げ木のコート掛け柱 8bit
  const S = 22;
  const PAL = {"d":"#381e1a","m":"#82462d","l":"#dfa16a"};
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
      rect(10, 4, 2, 13, 'm'); rect(10, 4, 1, 13, 'l');
      rect(9, 2, 4, 2, 'l');
      // 4 hooks curving up
      line(9, 7, 5, 4 + sw, 'm'); pt(4, 5 + sw, 'l');
      line(12, 7, 16, 4 - sw, 'm'); pt(17, 5 - sw, 'l');
      line(9, 10, 6, 8 - sw, 'd'); pt(5, 9 - sw, 'm');
      line(12, 10, 15, 8 + sw, 'd'); pt(16, 9 + sw, 'm');
      // Tripod legs
      line(10, 14, 4, 19, 'm'); line(11, 14, 17, 19, 'd'); rect(9, 16, 4, 2, 'd');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return bentwood_coat_stand_8bit;
},
function(){
const galvanometer_dial_8bit = (() => {
  // 検流計の揺れる針盤 8bit
  const S = 22;
  const PAL = {"d":"#2d2530","b":"#8a5818","g":"#e6b83c","l":"#fff5b0","w":"#fffdf2","r":"#d93232"};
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
      const a = -Math.PI / 2 + Math.sin((frame % 48) / 48 * Math.PI * 2) * 0.65;
      rect(5, 16, 12, 3, 'd'); rect(4, 14, 2, 2, 'g'); rect(16, 14, 2, 2, 'g');
      disc(11, 9, 7.2, (x, y) => x + y < 18 ? 'l' : x + y > 23 ? 'b' : 'g');
      disc(11, 9, 5.4, 'w');
      pt(7, 8, 'd'); pt(11, 5, 'r'); pt(15, 8, 'd');
      line(11, 12, 11 + Math.cos(a) * 6, 12 + Math.sin(a) * 6, 'r');
      rect(10, 12, 2, 2, 'g');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return galvanometer_dial_8bit;
},
function(){
const pocket_synthesizer_8bit = (() => {
  // 小型ポケットシンセ機器 8bit
  const S = 22;
  const PAL = {"d":"#232030","m":"#56516e","w":"#ffffff","r":"#d92e3e","g":"#28e090","l":"#b8ffda"};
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
      const k = Math.floor(t * 7) % 7;
      rect(2, 5, 18, 12, 'd'); rect(2, 5, 18, 1, 'm');
      // 3 red knobs
      rect(3, 7, 2, 2, 'r'); rect(6, 7, 2, 2, 'r'); rect(9, 7, 2, 2, 'r');
      // Waveform LED bar panel
      rect(13, 7, 6, 3, 'm');
      pt(14, 8 + Math.round(Math.sin(t * 12)), 'g');
      pt(16, 8 + Math.round(Math.cos(t * 12)), 'l');
      pt(18, 8, 'g');
      // Keys
      for (let i = 0; i < 8; i++) {
        rect(3 + i * 2, 11, 1, 5, i === k ? 'l' : 'w');
        if (i !== 2 && i !== 6 && i < 7) rect(4 + i * 2, 11, 1, 3, 'd');
      }
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pocket_synthesizer_8bit;
},
function(){
const water_level_bell_8bit = (() => {
  // 水位警報の回転灯柱 8bit
  const S = 22;
  const PAL = {"d":"#2d2938","y":"#ffdc42","s":"#9aa8bf","r":"#cc1f2c","l":"#ffa685","w":"#55ace6"};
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
      const side = Math.sin(t * Math.PI * 2) >= 0 ? 1 : -1;
      // River ripple + stone base
      rect(4, 19, 14, 1, 'w'); rect(7, 17, 8, 2, 's');
      // Hazard striped pole
      for (let y = 8; y <= 16; y++) rect(10, y, 2, 1, (y & 1) ? 'y' : 'd');
      rect(7, 12, 2, 3, 's'); pt(13, 11, 'y');
      // Spinning red beacon + beam flash!
      rect(9, 4, 4, 4, 'r'); pt(10, 5, 'l');
      rect(side > 0 ? 14 : 3, 4, 4, 3, 'l'); pt(side > 0 ? 18 : 2, 5, 'r');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return water_level_bell_8bit;
},
function(){
const misty_bamboo_bridge_8bit = (() => {
  // 朝霧の竹橋と渓流 8bit
  const S = 22;
  const PAL = {"s":"#d4eaeb","w":"#f2fcfc","b":"#356d38","l":"#95cf6c","t":"#8c5a32","r":"#2d7fb2","c":"#a6e4f2"};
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
      rect(2, 2, 18, 18, 's'); rect(2, 2, 18, 6, 'w');
      rect(2, 14, 18, 6, 'r');
      pt(4 + Math.round(t * 10), 16, 'c'); pt(15 - Math.round(t * 8), 18, 'c');
      // Bamboo stalks & leaves
      rect(3, 2, 2, 13, 'b'); rect(17, 2, 2, 13, 'b');
      pt(5, 4, 'l'); pt(6, 5, 'l'); pt(16, 4, 'l'); pt(15, 5, 'l');
      // Arched bridge
      for (let x = 2; x <= 19; x++) {
        const u = (x - 10.5) / 8.5;
        const y = Math.round(13 - (1 - u * u) * 3);
        pt(x, y, 't'); pt(x, y + 1, 't'); if (x % 4 === 0) pt(x, y - 1, 'b');
      }
      pt(10 + Math.round(Math.sin(t * 6.28) * 2), 9, 'w');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return misty_bamboo_bridge_8bit;
}
]);
