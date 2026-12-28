window.pixelBatch("6371-8bit",[
function(){
const solar_garden_bollard_8bit = (() => {
  // 太陽光充電の低い庭灯柱 8bit
  const S = 22;
  const PAL = {"d":"#2d3042","b":"#3585e0","o":"#ff9c2e","y":"#fff08a"};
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
      const g = Math.sin((frame % 48) / 48 * Math.PI * 2) > 0;
      rect(8, 17, 6, 2, 'd'); rect(10, 12, 2, 5, 'd');
      rect(9, 6, 4, 6, g ? 'y' : 'o');
      rect(6, 3, 10, 3, 'd'); rect(7, 4, 8, 1, 'b');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return solar_garden_bollard_8bit;
},
function(){
const autumn_mountain_ropeway_8bit = (() => {
  // 紅葉の谷を渡るゴンドラ 8bit
  const S = 22;
  const PAL = {"s":"#9ed0eb","m":"#b83e22","o":"#e67824","y":"#f5be35","r":"#d92e36","d":"#2d2938"};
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
      rect(2, 2, 18, 18, 's'); rect(2, 11, 18, 9, 'm');
      rect(2, 14, 18, 6, 'o'); rect(6, 13, 6, 3, 'y');
      line(2, 7, 19, 4, 'd');
      const gx = Math.round(4 + t * 12), gy = Math.round(7 - t * 2);
      pt(gx, gy + 1, 'd'); rect(gx - 1, gy + 2, 3, 3, 'r');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return autumn_mountain_ropeway_8bit;
},
function(){
const ice_crystal_bridge_8bit = (() => {
  // 透き通る氷結晶の細橋 8bit
  const S = 22;
  const PAL = {"b":"#2d82d9","c":"#6ec4ff","w":"#ffffff"};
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
      const t = Math.round((frame % 48) / 4);
      for (let x = 2; x <= 19; x++) {
        const u = (x - 10.5) / 8.5, y = Math.round(12 - (1 - u * u) * 4);
        pt(x, y, 'w'); pt(x, y + 1, 'c'); pt(x, y + 2, 'b');
        if (x % 4 === 0 && Math.abs(x - 10.5) > 2) rect(x, y + 3, 1, 3, 'c');
      }
      pt(3 + (t % 14), 6 + (t & 1), 'w');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ice_crystal_bridge_8bit;
},
function(){
const quilted_puffer_mittens_8bit = (() => {
  // 中綿入りのぷっくり手袋 8bit
  const S = 22;
  const PAL = {"r":"#e03e44","d":"#8a1c28","w":"#ffffff"};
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
      const s = Math.round(Math.sin((frame % 48) / 48 * Math.PI * 2) * 0.6);
      line(6, 3, 16, 3, 'w');
      oval(7, 11 + s, 3.6, 5.2, 'r'); rect(4, 16 + s, 6, 2, 'w'); pt(10, 12 + s, 'd');
      oval(15, 11 - s, 3.6, 5.2, 'r'); rect(12, 16 - s, 6, 2, 'w'); pt(12, 12 - s, 'd');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return quilted_puffer_mittens_8bit;
},
function(){
const iced_yuzu_honey_tea_8bit = (() => {
  // 輪切りゆずの蜂蜜アイス茶 8bit
  const S = 22;
  const PAL = {"g":"#c8e4f5","w":"#ffffff","t":"#e0a21c","y":"#ffe44d"};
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
      line(11, 7, 15, 2, 'w');
      rect(6, 5, 10, 14, 'g'); rect(7, 7, 8, 10, 't'); rect(6, 5, 1, 14, 'w');
      disc(10, 11 + b, 2.5, 'y'); pt(10, 11 + b, 'w');
      pt(13, 15 - b, 'w');
    };
  return function(frame = 0) {
    px.fill(0);
    drawFrame(frame | 0);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return iced_yuzu_honey_tea_8bit;
},
function(){
const balsa_glider_plane_8bit = (() => {
  // 軽木のゴム飛ばし飛行機  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#edd09e","W":"#fff1d2","d":"#b37d4a","r":"#d93832","R":"#ff7059","b":"#f0cf7b","y":"#ffe073","s":"#dceeff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (1), yi = Math.round(y) + (0);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 24;
    const bob = Math.round(Math.sin(t * Math.PI / 12) * 1.4);
    const body = [
      "............wW...",
      "..........wwrW...",
      ".........wwrww...",
      ".rR....wwwdw..b..",
      ".rR...wwwwww..b..",
      "WWdwwwwwdwwwwrR..",
      "dddyywwwywwwwwr..",
      ".......wwrrWW.b..",
      "........wwrrW.b..",
      ".........wwWW....",
      "..........dd....."
    ];
    paint(body, 2, 5 + bob);
    // Spinning propeller blades
    const ph = t % 6;
    if (ph < 2) { dot(16, 6 + bob, "y"); dot(16, 7 + bob, "b"); dot(16, 13 + bob, "b"); dot(16, 14 + bob, "y"); }
    else if (ph < 4) { dot(17, 8 + bob, "s"); dot(16, 9 + bob, "y"); dot(16, 12 + bob, "y"); dot(17, 13 + bob, "s"); }
    else { dot(16, 8 + bob, "b"); dot(17, 10 + bob, "s"); dot(16, 12 + bob, "b"); }
    if (t % 12 < 6) { dot(1, 9 + bob, "s"); dot(1, 12 + bob, "s"); }

    return canvas;
  };
})();
return balsa_glider_plane_8bit;
},
function(){
const fencing_scoring_box_8bit = (() => {
  // フェンシングの得点ランプ器  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"k":"#252938","d":"#3d455e","l":"#6b7899","m":"#c2d0e6","r":"#cc332e","R":"#ff7060","a":"#691b1e","g":"#1c9e4e","G":"#42f078","e":"#eaffde","n":"#114d2c","y":"#ffd947","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (-2), yi = Math.round(y) + (0);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 36;
    const hit = ((t + 10) % 36) >= 6 && ((t + 10) % 36) <= 26;
    const body = [
      "......myym......",
      "..llllllllllll..",
      ".lddddddddddddd.",
      ".ldmmdmmmmdmmmd.",
      ".ldmRrdmmmgGemd.",
      ".ldrrrdmmmgGGmd.",
      ".ldarrdmmmgGGmd.",
      ".ldmmdmddmdmmmd.",
      ".ldddddyydddddd.",
      ".lkkkkkkkkkkkkk.",
      "..dkk......kkd.."
    ];
    paint(body, 3, 6);
    if (!hit) {
      paint(["nn", "gn", "nn"], 13, 10);
      dot(13, 13, "d");
    } else {
      paint(["eG", "WG", "GG"], 13, 10);
      dot(14, 14, "y");
      const sp = t % 4;
      if (sp < 2) { dot(14, 3, "W"); dot(18, 6, "G"); dot(19, 10, "W"); }
      else { dot(12, 4, "y"); dot(17, 4, "W"); dot(19, 11, "G"); }
    }

    return canvas;
  };
})();
return fencing_scoring_box_8bit;
},
function(){
const stained_glass_moon_charm_8bit = (() => {
  // 三日月のステンド飾り  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"k":"#1c1d30","b":"#1f4eb5","B":"#3d96f0","c":"#9ee0ff","i":"#5643cc","g":"#e8b338","G":"#ffe878","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 48;
    const sw = Math.round(Math.sin(t * Math.PI / 24));
    const moon = [
      "....cB......",
      "..kBBk......",
      ".kBBk.......",
      ".kcck...G...",
      "kBBbk..gWg..",
      "kibbk...G...",
      "kBBbk.......",
      ".kcckk......",
      ".kBBkBkk....",
      "..kBBcBBkk..",
      "...kBbbbBBk.",
      "....kkkkk..."
    ];
    dot(10, 2, "g"); dot(11, 2, "G"); dot(10, 3, "g");
    dot(10 + sw, 4, "g");
    paint(moon, 5 + sw, 5);
    dot(9 + sw, 17, "g"); dot(9 + sw, 18, "B");
    if (Math.sin(t * Math.PI / 12) > 0.2) dot(4 + sw, 6, "W");
    else dot(15 + sw, 14, "W");

    return canvas;
  };
})();
return stained_glass_moon_charm_8bit;
},
function(){
const wooden_rain_wheel_8bit = (() => {
  // 砂が鳴る回転木製ドラム  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#8c4c2a","W":"#e09b5e","d":"#542a18","g":"#89b7d6","G":"#d9f3ff","s":"#ffd966","c":"#4fc4ff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (1), yi = Math.round(y) + (1);
    if (xi >= 0 && xi < 24 && yi >= 0 && yi < 24) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);

    const t = frame % 48;
    const drum = [
      "....wWWWWWw...",
      "..wWWdddddWWw.",
      ".wWdGggggggdWw",
      ".wWdggGGGGgdWw",
      "wWdgggggggggdW",
      "wWdgggggggggdW",
      "wWdgggggggggdW",
      "wWdggggsggggdW",
      ".wWdgssssggdWw",
      ".wWdssWWssgdWw",
      "..wWWdddddWWw.",
      "....dwwwwwd..."
    ];
    paint(drum, 4, 5);
    // Rotating wooden spoke hub cross
    const ph = Math.floor(t / 12) % 4;
    if (ph % 2 === 0) {
      paint(["w", "w", "W", "w", "w"], 10, 8);
      paint(["wWWww"], 8, 10);
    } else {
      dot(8, 8, "w"); dot(9, 9, "w"); dot(10, 10, "W"); dot(11, 11, "w"); dot(12, 12, "w");
      dot(12, 8, "w"); dot(11, 9, "w"); dot(9, 11, "w"); dot(8, 12, "w");
    }
    // Falling beads & cyan ripple arcs
    const by = 8 + (t % 5);
    dot(9, by, "s"); dot(12, 8 + ((t + 2) % 5), "c");
    if (t % 12 < 6) { dot(2, 9, "c"); dot(2, 11, "c"); dot(19, 9, "c"); dot(19, 11, "c"); }
    else { dot(1, 10, "G"); dot(20, 10, "G"); }

    return canvas;
  };
})();
return wooden_rain_wheel_8bit;
},
function(){
const braided_hemp_cord_8bit = (() => {
  // 撚り合わせた太い麻紐巻き  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"d":"#69472c","m":"#a87d4c","h":"#d9b57c","H":"#f7e1b5"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (-2), yi = Math.round(y) + (-1);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 40;
    const sw = Math.round(Math.sin(t * Math.PI / 20));
    const coil = [
      "...hHhHhHhH...",
      ".mHhdddddHhm..",
      ".hHhmHmHmHhm..",
      ".dmHmHmHmHmd..",
      ".hHhHhHhHhHh..",
      ".dmHmHmHmHmd..",
      ".hHhHhHhHhHh..",
      ".dmmHmHmHmmdh.",
      "..ddmHmHmdd...",
      "...ddddddd...."
    ];
    paint(coil, 3, 6);
    // Unraveling loose fiber tail waving right
    dot(15, 13, "h"); dot(16, 13, "H"); dot(17, 14 + sw, "m"); dot(18, 14 + sw, "H");
    dot(19, 13 + sw, "h"); dot(19, 15 + sw, "d");

    return canvas;
  };
})();
return braided_hemp_cord_8bit;
}
]);
