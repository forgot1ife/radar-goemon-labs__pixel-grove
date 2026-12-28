window.pixelBatch("6331-8bit",[
function(){
const matcha_warabi_cup_8bit = (() => {
  // 黒蜜がけ抹茶わらび餅 8bit
  const S = 22;
  const PAL = {"c":"#bf9b7e","d":"#6e4e3a","m":"#529c45","l":"#9ee068","s":"#3e1e14","k":"#e6b856"};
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
      const j = Math.round(Math.sin((frame % 36) / 36 * Math.PI * 4) * 0.6);
      line(14, 9, 18, 3, 'k');
      // Mochi cubes
      rect(5, 9 + j, 4, 4, 'm'); rect(5, 9 + j, 4, 1, 's'); pt(6, 10 + j, 'l');
      rect(11, 9 - j, 4, 4, 'm'); rect(11, 9 - j, 4, 1, 's');
      rect(8, 6 + j, 5, 4, 'l'); rect(8, 6 + j, 5, 1, 's'); pt(10, 8 + j, 'k');
      // Ceramic bowl
      rect(3, 13, 16, 4, 'c'); rect(5, 17, 12, 2, 'd'); rect(3, 13, 16, 1, 'd');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return matcha_warabi_cup_8bit;
},
function(){
const arched_cat_stretch_8bit = (() => {
  // 背中を伸ばす猫のシルエット体 8bit
  const S = 22;
  const PAL = {"c":"#232038","l":"#5f5b85","r":"#ff5268","e":"#ffe45c"};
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
      const ar = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2) * 1.1);
      // Front paws low left
      rect(2, 16, 4, 2, 'c');
      // Arching spine
      for (let i = 0; i <= 10; i++) {
        const u = i / 10, x = 5 + u * 10, y = 14 - Math.sin(u * Math.PI) * (5 + ar) - u * 2;
        rect(x, y, 2, 2, 'c'); pt(x, y, 'l');
      }
      // Head + ears + eye
      rect(4, 12, 3, 3, 'c'); pt(4, 11, 'c'); pt(6, 11, 'c'); pt(4, 13, 'e');
      // Hind leg + high curved tail
      rect(15, 12, 2, 6, 'c'); line(16, 10, 18, 5, 'c'); pt(17, 4, 'l');
      // Red stretch bounce ticks
      pt(9, 5 - ar, 'r'); pt(12, 4 - ar, 'r');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return arched_cat_stretch_8bit;
},
function(){
const sterile_forceps_jar_8bit = (() => {
  // ピンセット立ての滅菌瓶 8bit
  const S = 22;
  const PAL = {"g":"#d2ebf7","w":"#ffffff","d":"#6a829e","l":"#64b8de","s":"#9aa8bf"};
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
      const wv = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2));
      line(7, 15, 6, 4, 's'); line(14, 15, 15, 5, 's');
      disc(6, 3, 1.2, 'w'); disc(15, 4, 1.2, 'w');
      rect(5, 7, 12, 12, 'g'); rect(5, 12 + wv, 12, 7 - wv, 'l');
      rect(5, 7, 12, 1, 'w'); rect(6, 9, 1, 8, 'w'); rect(16, 7, 1, 12, 'd');
      rect(6, 18, 10, 1, 'd');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return sterile_forceps_jar_8bit;
},
function(){
const electric_milk_frother_8bit = (() => {
  // 卓上の電動ミルク泡立て器 8bit
  const S = 22;
  const PAL = {"s":"#8694b0","l":"#cbd7ea","w":"#ffffff","b":"#2886c9","d":"#3d485e"};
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
      const bl = Math.floor((frame % 24) / 3) & 1;
      rect(9, 3, 4, 7, 'l'); rect(12, 3, 1, 7, 's'); rect(10, 5, 2, 2, 'b');
      rect(10, 10, 2, 6, 's');
      rect(6 + bl, 15, 9 - bl * 2, 2, 'w'); rect(8, 18, 6, 1, 'd');
      pt(5, 13 + bl, 'w'); pt(16, 14 - bl, 'w'); pt(7, 17 - bl, 'b');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return electric_milk_frother_8bit;
},
function(){
const wooden_jacobs_ladder_8bit = (() => {
  // ぱたぱた返る板からくり 8bit
  const S = 22;
  const PAL = {"w":"#c98444","l":"#ecc07d","d":"#6e3a1c","r":"#d92e36"};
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
      for (let i = 0; i < 4; i++) {
        const p = Math.sin(Math.max(0, Math.min(1, ((t + 0.14) % 1) * 4 - i)) * Math.PI);
        const xo = Math.round(p * (i % 2 === 0 ? 3 : -3));
        const y = 3 + i * 4;
        rect(6 + xo, y, 10, 3, i % 2 === 0 ? 'w' : 'l');
        rect(6 + xo, y + 2, 10, 1, 'd');
        if (i % 2 === 0) { rect(8 + xo, y, 1, 4, 'r'); rect(13 + xo, y, 1, 4, 'r'); }
        else rect(10 + xo, y, 2, 4, 'r');
      }
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_jacobs_ladder_8bit;
},
function(){
const brass_wax_seal_stamp_8bit = (() => {
  // 月紋章の真鍮シーリング印 8bit
  const S = 22;
  const PAL = {"w":"#803424","l":"#c96846","d":"#3d1914","g":"#edbe3e","y":"#fff2a0","b":"#8a5814"};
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
      const tl = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2) * 0.8);
      disc(11 - tl, 5, 3.0, (x, y) => x < 11 ? 'l' : 'w');
      rect(9 - tl, 8, 4, 4, 'd');
      rect(8, 12, 6, 3, 'g');
      oval(11 + tl, 16, 5.2, 3.0, (x, y, u, v) => v > 0.4 ? 'b' : 'g');
      pt(10 + tl, 16, 'y'); pt(9 + tl, 16, 'y');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_wax_seal_stamp_8bit;
},
function(){
const rattan_magazine_basket_8bit = (() => {
  // 籐編みの持ち手付き籠棚 8bit
  const S = 22;
  const PAL = {"r":"#c98847","d":"#6e3c1c","l":"#ecc07d","b":"#2d7ab8","c":"#e04848","y":"#f0c23a","g":"#48a868"};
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
      // Handle
      for (let i = -5; i <= 5; i++) pt(11 + i, 4 + Math.abs(i) * 0.7, 'r');
      // Colorful magazines
      rect(5 + sw, 7, 4, 6, 'b'); rect(9, 6, 4, 7, 'c'); rect(13 - sw, 8, 4, 5, 'y'); pt(8, 8, 'g');
      // Woven basket
      for (let y = 12; y <= 18; y++) for (let x = 4; x <= 17; x++) pt(x, y, ((x + y) & 1) ? 'r' : 'd');
      rect(3, 12, 16, 1, 'l');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return rattan_magazine_basket_8bit;
},
function(){
const tuning_fork_resonance_8bit = (() => {
  // 共鳴箱付き音叉の実験 8bit
  const S = 22;
  const PAL = {"w":"#b3723a","d":"#5e321a","l":"#f0bd7a","s":"#cfdcf2","c":"#68e2ff","k":"#1e1820"};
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
      const v = Math.round(Math.sin((frame % 36) / 36 * Math.PI * 12) * 0.8);
      rect(4, 14, 14, 5, 'w'); rect(4, 14, 14, 1, 'l'); rect(6, 15, 4, 3, 'k');
      rect(10, 10, 2, 4, 's'); rect(7, 9, 8, 2, 's');
      rect(7 + v, 3, 2, 7, 's'); rect(13 - v, 3, 2, 7, 's');
      if (v !== 0) { pt(4, 5, 'c'); pt(17, 5, 'c'); pt(2, 16, 'c'); }
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return tuning_fork_resonance_8bit;
},
function(){
const field_cassette_deck_8bit = (() => {
  // 肩掛けの小型録音機 8bit
  const S = 22;
  const PAL = {"d":"#242636","m":"#565978","s":"#d8e2ee","b":"#233566","r":"#e63946","br":"#5e3824"};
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
      const sp = Math.floor((frame % 36) / 6) & 1;
      for (let i = -6; i <= 6; i++) pt(11 + i, 3 + Math.abs(i) * 0.5, 'br');
      rect(3, 7, 16, 11, 'd'); rect(3, 7, 16, 3, 's');
      rect(5, 8, 2, 1, 'r'); rect(8, 8, 2, 1, 'd'); rect(14, 8, 4, 2, 'm');
      rect(5, 11, 10, 5, 'b');
      disc(7 + sp * 0, 13, 1.3, 's'); disc(12, 13, 1.3, 's');
      pt(7 + sp, 13, 'd'); pt(12 - sp, 13, 'd');
      pt(17, 12, sp ? 'r' : 'm');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return field_cassette_deck_8bit;
},
function(){
const retro_milk_box_8bit = (() => {
  // 軒先の木製牛乳受け箱 8bit
  const S = 22;
  const PAL = {"w":"#b37640","d":"#5e341c","l":"#ecc185","c":"#ffffff","b":"#3578cf","r":"#d93e3e"};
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
      const op = Math.round(Math.max(0, Math.sin((frame % 60) / 60 * Math.PI * 2)) * 4);
      line(3, 6, 11, 3, 'l'); line(11, 3, 19, 6, 'w'); rect(4, 6, 14, 13, 'w'); rect(5, 7, 12, 11, 'd');
      rect(7, 12, 3, 6, 'c'); pt(8, 10, 'r'); rect(11, 12, 3, 6, 'c'); pt(12, 10, 'b');
      rect(5, 7, 12 - op, 11, 'c');
      if (op < 3) { rect(9, 11, 3, 4, 'b'); pt(10, 10, 'b'); }
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return retro_milk_box_8bit;
}
]);
