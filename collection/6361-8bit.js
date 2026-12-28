window.pixelBatch("6361-8bit",[
function(){
const diving_puffin_chick_8bit = (() => {
  // よちよち歩くツノメドリ雛 8bit
  const S = 22;
  const PAL = {"d":"#3b4057","w":"#ffffff","o":"#f08c2e","k":"#181924"};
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
      const wd = Math.round(Math.sin((frame % 36) / 36 * Math.PI * 4));
      oval(10, 12, 5.2, 5.5, 'd'); oval(10, 13, 3.2, 3.6, 'w');
      disc(11, 6, 3.8, 'd'); disc(12, 6, 2.2, 'w'); pt(12, 5, 'k');
      rect(15, 6, 4, 2, 'o');
      rect(3, 11 + wd, 3, 2, 'd');
      rect(7, 18 - Math.max(0, wd), 3, 1, 'o'); rect(12, 18 + Math.min(0, wd), 3, 1, 'o');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return diving_puffin_chick_8bit;
},
function(){
const crispy_garlic_toast_8bit = (() => {
  // 香ばしいガーリックトースト 8bit
  const S = 22;
  const PAL = {"c":"#9c5220","b":"#f0c858","l":"#fff4a8","g":"#54a63a","w":"#ffffff"};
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
      const t = Math.round(((frame % 48) / 48) * 2);
      oval(11, 13, 8.2, 5.2, 'c'); oval(11, 12, 7.0, 4.2, (x, y, u, v) => Math.hypot(u, v) < 0.55 ? 'l' : 'b');
      pt(8, 12, 'g'); pt(13, 11, 'g'); pt(11, 13, 'g');
      pt(8 + t, 6, 'w'); pt(14 - t, 5, 'w');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crispy_garlic_toast_8bit;
},
function(){
const blinking_eyelid_lash_8bit = (() => {
  // ぱちりと瞬くまつげの瞳 8bit
  const S = 22;
  const PAL = {"k":"#18141c","w":"#ffffff","a":"#d98a22","l":"#ffe478"};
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
      const cl = (frame % 48) > 36 && (frame % 48) < 43;
      if (cl) { rect(3, 11, 16, 2, 'k'); return; }
      oval(11, 11, 7.5, 4.5, 'w');
      disc(11, 11, 3.2, 'a'); disc(11, 11, 1.5, 'k'); pt(10, 10, 'w'); pt(12, 12, 'l');
      for (let i = -7; i <= 7; i++) pt(11 + i, 11 - Math.round(Math.sqrt(Math.max(0, 1 - i * i / 49)) * 4.5), 'k');
      pt(4, 7, 'k'); pt(11, 5, 'k'); pt(18, 7, 'k');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return blinking_eyelid_lash_8bit;
},
function(){
const glass_mortar_pestle_8bit = (() => {
  // 調剤用のガラス乳鉢と棒 8bit
  const S = 22;
  const PAL = {"g":"#c8e4f5","d":"#6a829e","w":"#ffffff"};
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
      const gr = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2) * 2);
      line(10 + gr, 12, 15 + gr, 3, 'g'); line(11 + gr, 12, 16 + gr, 3, 'w');
      rect(4, 10, 14, 6, 'g'); rect(5, 16, 12, 2, 'd'); rect(7, 18, 8, 1, 'd');
      rect(4, 10, 14, 1, 'w'); rect(6, 13, 10, 2, 'w');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return glass_mortar_pestle_8bit;
},
function(){
const cordless_garment_brush_8bit = (() => {
  // 充電式の電動ほこり取り機 8bit
  const S = 22;
  const PAL = {"w":"#ffffff","s":"#98a6bd","b":"#2d82d9","c":"#7ce2ff","l":"#68ff9a"};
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
      const t = (frame % 24) / 24;
      rect(2, 7, 13, 6, 'w'); rect(2, 7, 13, 1, 's'); rect(2, 12, 13, 1, 's'); pt(6, 9, 'l');
      rect(13, 11, 6, 4, Math.floor(t * 8) & 1 ? 'c' : 'b');
      pt(18 - Math.round(t * 3), 17 - Math.round(t * 2), 'w');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return cordless_garment_brush_8bit;
},
function(){
const tin_spinning_top_whistle_8bit = (() => {
  // 鳴るブリキの色独楽 8bit
  const S = 22;
  const PAL = {"r":"#f04e4e","y":"#ffe042","b":"#358be0","s":"#cedcf0","n":"#ff70a6"};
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
      const t = Math.floor((frame % 24) / 4);
      rect(10, 3, 2, 5, 's');
      oval(11, 11, 7.2, 3.8, (x) => ['r', 'y', 'b'][(x + t) % 3]);
      rect(9, 15, 4, 2, 's'); pt(10, 17, 's'); pt(11, 18, 's');
      pt(16 + (t & 1), 6 - (t & 1), 'n');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return tin_spinning_top_whistle_8bit;
},
function(){
const ceramic_ink_dish_8bit = (() => {
  // 青い花柄の陶器インク皿 8bit
  const S = 22;
  const PAL = {"w":"#ffffff","b":"#1c429c","l":"#5cb4ff","s":"#9da9bf"};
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
      const t = Math.floor((frame % 48) / 12) & 1;
      oval(11, 12, 8.2, 5.5, 's');
      oval(11, 11, 8.2, 5.5, (x, y, u, v) => Math.hypot(u, v) > 0.72 ? (((x + y) & 1) ? 'l' : 'w') : 'b');
      pt(9 + t, 10, 'l'); pt(12 - t, 12, 'w');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ceramic_ink_dish_8bit;
},
function(){
const foldable_camp_table_8bit = (() => {
  // 折りたたみ木製キャンプ机 8bit
  const S = 22;
  const PAL = {"w":"#c9884a","l":"#f2ca8c","d":"#5e321a"};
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
      const b = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2) * 0.6);
      line(5, 10 + b, 15, 18, 'd'); line(17, 10 + b, 7, 18, 'w');
      rect(3, 6 + b, 16, 4, 'l'); rect(3, 8 + b, 16, 2, 'w'); rect(3, 10 + b, 16, 1, 'd');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return foldable_camp_table_8bit;
},
function(){
const magnetic_levitation_top_8bit = (() => {
  // 磁力で宙に浮かぶコマ実験 8bit
  const S = 22;
  const PAL = {"b":"#2462bf","c":"#7ce2ff","s":"#cedcf0","w":"#ffffff"};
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
      const bob = Math.round(Math.sin((frame % 36) / 36 * Math.PI * 2) * 1.1);
      oval(11, 16, 7.2, 3.0, 'b'); oval(11, 15, 6.2, 2.2, 'c');
      rect(10, 3 + bob, 2, 3, 'w');
      oval(11, 7 + bob, 4.2, 1.8, 's');
      line(7, 8 + bob, 11, 12 + bob, 'w'); line(15, 8 + bob, 11, 12 + bob, 's');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return magnetic_levitation_top_8bit;
},
function(){
const portable_vinyl_spinner_8bit = (() => {
  // スーツケース型レコード機 8bit
  const S = 22;
  const PAL = {"r":"#c92936","c":"#ebd9bd","k":"#161722","s":"#cedcf0","y":"#ffe45c"};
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
      const t = Math.floor((frame % 36) / 9) & 1;
      rect(4, 3, 14, 7, 'r'); rect(6, 5, 10, 4, 'c');
      rect(3, 10, 16, 8, 'r');
      oval(9, 14, 4.5, 2.5, 'k'); pt(9, 14, 'r');
      line(16, 11, 12, 14, 's'); pt(16, 6 - t, 'y');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return portable_vinyl_spinner_8bit;
}
]);
