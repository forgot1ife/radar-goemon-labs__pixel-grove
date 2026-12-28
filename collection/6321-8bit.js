window.pixelBatch("6321-8bit",[
function(){
const retro_tram_bell_car_8bit = (() => {
  // 赤いレトロ路面車両 8bit
  const S = 22;
  const PAL = {"r":"#cc2936","l":"#ff705c","c":"#ebd9bd","g":"#8ad4ff","y":"#ffe468","d":"#3a384a","s":"#7ce8ff"};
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
      const b = Math.round(Math.sin(t * Math.PI * 8) * 0.5);
      line(7, 7 + b, 11, 3, 'd'); line(15, 7 + b, 11, 3, 'd'); rect(8, 2, 6, 1, 'd');
      if (Math.floor(t * 12) % 2 === 0) pt(11, 1, 's');
      rect(3, 7 + b, 16, 4, 'c'); rect(3, 11 + b, 16, 5, 'r'); rect(3, 11 + b, 16, 1, 'y');
      rect(5, 8 + b, 3, 2, 'g'); rect(10, 8 + b, 3, 2, 'g'); rect(15, 8 + b, 2, 2, 'g');
      pt(3, 13 + b, 'y'); pt(2, 15 + b, 'y');
      rect(5, 16, 3, 3, 'd'); rect(14, 16, 3, 3, 'd'); rect(2, 19, 18, 1, 'd');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return retro_tram_bell_car_8bit;
},
function(){
const stamina_wheel_ring_8bit = (() => {
  // 緑の円形スタミナ輪 8bit
  const S = 22;
  const PAL = {"d":"#1f2d36","g":"#28c456","l":"#a4ff78","w":"#ffffff"};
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
      const pct = t < 0.5 ? 1 - t * 1.4 : 0.3 + (t - 0.5) * 1.4;
      for (let y = 3; y <= 18; y++) for (let x = 3; x <= 18; x++) {
        const dx = x - 10.5, dy = y - 10.5, d = Math.hypot(dx, dy);
        if (d < 4.8 || d > 8.1) continue;
        let a = Math.atan2(dy, dx) + Math.PI / 2; if (a < 0) a += Math.PI * 2;
        pt(x, y, a / (Math.PI * 2) <= pct ? (d < 6.4 ? 'l' : 'g') : 'd');
      }
      paint(['..w', '.w.', 'www', '.w.', 'w..'], 9, 8);
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return stamina_wheel_ring_8bit;
},
function(){
const glass_clock_pavilion_8bit = (() => {
  // 硝子屋根の時計あずまや 8bit
  const S = 22;
  const PAL = {"w":"#ffffff","s":"#98a6bd","g":"#6eb2db","c":"#d8f2ff","y":"#ffe478","d":"#303848"};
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
      rect(3, 18, 16, 2, 's'); rect(4, 17, 14, 1, 'w');
      rect(5, 11, 1, 6, 'w'); rect(9, 11, 1, 6, 's'); rect(12, 11, 1, 6, 's'); rect(16, 11, 1, 6, 'w');
      rect(5, 14, 4, 1, 'w'); rect(13, 14, 4, 1, 'w');
      oval(11, 10, 7.2, 4.2, (x, y, u, v) => v > 0.2 ? 'w' : Math.abs(u) < 0.15 ? 'w' : (u < 0 ? 'c' : 'g'));
      rect(9, 2, 4, 4, 'y'); rect(10, 3, 2, 2, 'w');
      pt(10 + (Math.floor(t * 4) & 1), 3, 'd');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return glass_clock_pavilion_8bit;
},
function(){
const lunar_chakram_ring_8bit = (() => {
  // 銀月の双刃チャクラム 8bit
  const S = 22;
  const PAL = {"d":"#4a5578","s":"#c9d7ed","w":"#ffffff","c":"#68baff","g":"#754c3b"};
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
      const a = (frame % 36) / 36 * Math.PI * 2;
      for (let y = 3; y <= 18; y++) for (let x = 3; x <= 18; x++) {
        const dx = x - 10.5, dy = y - 10.5, d = Math.hypot(dx, dy);
        if (d < 4.4 || d > 7.4) continue;
        const th = Math.atan2(dy, dx) - a;
        pt(x, y, Math.abs(Math.sin(th)) < 0.25 ? 'g' : d > 6.2 ? 'w' : Math.cos(th * 2) > 0.5 ? 'c' : 's');
      }
      // Twin crescent tips
      for (const k of [0, Math.PI]) {
        pt(10.5 + Math.cos(a + k) * 8.4, 10.5 + Math.sin(a + k) * 8.4, 'w');
        pt(10.5 + Math.cos(a + k + 0.3) * 8.0, 10.5 + Math.sin(a + k + 0.3) * 8.0, 'c');
      }
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return lunar_chakram_ring_8bit;
},
function(){
const dewdrop_fern_spiral_8bit = (() => {
  // 朝露光るゼンマイの渦 8bit
  const S = 22;
  const PAL = {"d":"#274d20","m":"#62a830","l":"#b8e05a","w":"#d8f6ff","b":"#4aa8e0"};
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
      line(7, 19, 7, 11, 'm'); line(8, 19, 8, 11, 'd');
      line(7, 16, 4, 14, 'l'); line(8, 15, 12, 13, 'm');
      for (let i = 0; i <= 24; i++) {
        const u = i / 24, a = -Math.PI + u * Math.PI * 2.4, r = 5.0 * (1 - u * 0.72);
        pt(12 + sw + Math.cos(a) * r, 10 + Math.sin(a) * r, i % 3 === 0 ? 'l' : 'm');
      }
      rect(11 + sw, 3, 2, 2, 'w'); pt(12 + sw, 4, 'b');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return dewdrop_fern_spiral_8bit;
},
function(){
const leather_stitch_awl_8bit = (() => {
  // 革細工の丸柄千枚通し 8bit
  const S = 22;
  const PAL = {"w":"#a86434","d":"#592e1a","l":"#e8b678","b":"#dca42c","s":"#cedcf0","k":"#ffffff"};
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
      const p = Math.round(Math.sin((frame % 36) / 36 * Math.PI * 2) * 0.8);
      disc(6 + p, 6 + p, 3.0, (x, y) => x + y < 12 + p * 2 ? 'l' : 'w');
      disc(8 + p, 8 + p, 2.2, 'w');
      rect(9 + p, 9 + p, 2, 2, 'b');
      line(11 + p, 11 + p, 18 + p, 18 + p, 's');
      pt(18 + p, 18 + p, 'k'); pt(17 + p, 18 + p, 'b');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return leather_stitch_awl_8bit;
},
function(){
const teacup_cloud_sprite_8bit = (() => {
  // 湯呑みに住む雲の精 8bit
  const S = 22;
  const PAL = {"w":"#ffffff","c":"#d2e2f2","b":"#3570b5","k":"#1f2030","p":"#f5a8b8","t":"#56a662"};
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
      const bob = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2) * 0.7);
      const bl = (frame % 48) > 34 && (frame % 48) < 38;
      // Cloud sprite
      oval(11, 8 + bob, 4.8, 3.5, (x, y, u, v) => v > 0.4 ? 'c' : 'w');
      pt(7, 8 + bob, 'p'); pt(15, 8 + bob, 'p');
      if (!bl) { pt(9, 7 + bob, 'k'); pt(13, 7 + bob, 'k'); } else { pt(9, 8 + bob, 'k'); pt(13, 8 + bob, 'k'); }
      // Teacup
      rect(6, 11, 10, 1, 't');
      rect(6, 12, 10, 7, 'w'); rect(14, 12, 2, 7, 'c');
      rect(6, 14, 10, 2, 'b'); rect(7, 19, 8, 1, 'c');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return teacup_cloud_sprite_8bit;
},
function(){
const clockmaker_apprentice_8bit = (() => {
  // 拡大鏡の時計見習い 8bit
  const S = 22;
  const PAL = {"h":"#633d2b","s":"#f0c09c","v":"#356652","w":"#ffffff","g":"#f5cc3e","c":"#a6e4ff","k":"#231820"};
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
      const bob = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2) * 0.8);
      rect(6, 3, 8, 3, 'h'); rect(6, 6, 8, 6, 's');
      pt(8, 8, 'k'); rect(11, 7, 3, 3, 'g'); pt(12, 8, 'c');
      rect(5, 12, 10, 7, 'v'); rect(8, 12, 4, 5, 'w'); pt(10, 14, 'g');
      // Tweezers + gold gear
      line(14, 14 + bob, 17, 10 + bob, 'w');
      disc(17, 8 + bob, 2.0, 'g'); pt(17, 8 + bob, 'k');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clockmaker_apprentice_8bit;
},
function(){
const dark_mode_moon_bar_8bit = (() => {
  // 月太陽のテーマ切替バー 8bit
  const S = 22;
  const PAL = {"l":"#7ecbff","d":"#233566","s":"#ffb82e","y":"#fff280","w":"#ffffff","m":"#c8d6ed"};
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
      const p = 0.5 - 0.5 * Math.cos((frame % 60) / 60 * Math.PI * 2);
      const night = p > 0.5;
      oval(7, 11, 4.5, 4.5, night ? 'd' : 'l');
      oval(15, 11, 4.5, 4.5, night ? 'd' : 'l');
      rect(7, 7, 8, 9, night ? 'd' : 'l');
      const kx = Math.round(7 + p * 8);
      disc(kx, 11, 3.0, night ? 'm' : 's');
      if (night) disc(kx + 1, 10, 2.0, 'd'); else pt(kx - 1, 10, 'y');
      pt(night ? 6 : 15, 9, 'w');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return dark_mode_moon_bar_8bit;
},
function(){
const sleeping_red_fox_8bit = (() => {
  // 丸まって眠る子キツネ 8bit
  const S = 22;
  const PAL = {"f":"#f07c2b","d":"#a8401c","c":"#fffcf2","r":"#ff969c","k":"#261724","z":"#7cc4ff"};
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
      const br = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2) * 0.6);
      oval(11, 13 - br, 7.2, 5.2, (x, y, u, v) => v > 0.4 ? 'd' : 'f');
      // Ears
      rect(4, 7, 2, 3, 'f'); pt(5, 8, 'r'); rect(8, 7, 2, 3, 'd');
      // Sleeping eye & nose
      pt(5, 12, 'k'); pt(3, 13, 'k');
      // White fluffy tail tip across front
      rect(4, 15, 5, 3, 'c'); rect(9, 15, 6, 3, 'f');
      pt(17, 6 - (Math.floor(frame / 16) % 2), 'z');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return sleeping_red_fox_8bit;
}
]);
