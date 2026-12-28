window.pixelBatch("6561-16bit",[
function(){
const iced_matcha_lemonade_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 70;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1f2424",G0:"#768c9e",G1:"#b8d1e3",G2:"#e3f3ff",W:"#ffffff",L0:"#c48a14",L1:"#f7ca28",L2:"#ffe966",L3:"#fff6b3",M0:"#234f24",M1:"#3d8033",M2:"#6cb54d",M3:"#b4e082",I:"#dff7ff",S:"#e85648"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
    else if (!c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const ph = t * Math.PI / 12;
      // Angled coral drinking straw poking out top right
      line("S", 39, 28, 49, 10, 3);
      line("W", 38, 28, 48, 10, 1);
      // Fresh lemon slice perched on left glass rim
      disc("L1", 21, 23, 6.5);
      disc("W", 21, 23, 5.2);
      disc("L2", 21, 23, 4.2);
      for (let k = 0; k < 6; k++) line("W", 21, 23, 21 + Math.cos(k * Math.PI / 3) * 4, 23 + Math.sin(k * Math.PI / 3) * 4);
      // Tall cylindrical clear glass body
      for (let y = 23; y <= 60; y++) {
        const half = y > 56 ? 12 : 13;
        for (let x = 35 - half; x <= 35 + half; x++) {
          const u = (x - 35) / half;
          if (y >= 57) { dot(u < 0 ? "G2" : "G0", x, y); continue; }
          if (Math.abs(u) > 0.88) { dot(u < 0 ? "G2" : "G0", x, y); continue; }
          if (y < 29) { dot(u < -0.2 ? "G2" : "G1", x, y); continue; }
          // Beautiful two-layer matcha over golden lemonade gradient!
          const layer = y + Math.sin(u * 4 + ph) * 1.1;
          if (layer < 40) {
            dot(u < -0.4 ? "M2" : u < 0.45 ? "M1" : "M0", x, y);
          } else if (layer < 43) {
            dot(bayer[y & 3][x & 3] < 8 ? "M2" : "L2", x, y);
          } else {
            dot(u < -0.4 ? "L3" : u < 0.45 ? "L1" : "L0", x, y);
          }
        }
      }
      // Floating translucent ice cubes gently bobbing inside top matcha layer
      const bob = Math.sin(ph) * 0.9;
      rect("I", 27, 29 + bob, 7, 6); dot("W", 28, 30 + bob);
      rect("I", 36, 31 - bob, 7, 6); dot("W", 37, 32 - bob);
      // Fizzing bright bubbles rising continuously through lemonade -> matcha
      for (let i = 0; i < 6; i++) {
        const p = ((t + i * 4) % 24) / 24;
        const bx = 26 + i * 3.5 + Math.sin(ph + i * 1.5) * 1;
        const by = 55 - p * 26;
        dot(by > 41 ? "W" : "M3", bx, by);
      }
      // Rim ellipse & glossy vertical glass reflection
      for (let a = 0; a <= Math.PI * 2; a += 0.08) {
        dot(Math.sin(a) >= 0 ? "W" : "G1", 35 + Math.cos(a) * 13.5, 23 + Math.sin(a) * 3);
      }
      line("W", 25, 28, 25, 53);
      line("G2", 26, 30, 26, 51);
    
    flush("K");
    return canvas;
  };
})();
return iced_matcha_lemonade_16bit;
},
function(){
const windup_crawling_turtle_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1d261c",G0:"#235224",G1:"#3e8732",G2:"#74c24c",G3:"#b5e87d",Y0:"#b87c19",Y1:"#ffd042",Y2:"#fff2a6",S0:"#546073",S1:"#96a4bd",S2:"#dce6f5",W:"#ffffff",E:"#1c1a29"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
    else if (!c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 16;
      const step = Math.round(Math.sin(t * Math.PI / 8) * 2.5);
      const bob = Math.abs(step) > 1 ? -1 : 0;
      // Rotating silver wind-up key on side/top rear of shell
      const kSpan = Math.max(1.5, Math.abs(Math.cos(t * Math.PI / 4)) * 5);
      rect("S0", 47, 30 + bob, 4, 2);
      oval("S1", 52, 26 + bob, kSpan, 3.5);
      oval("S2", 52, 26 + bob, Math.max(0.6, kSpan - 1.2), 2);
      oval("S1", 52, 35 + bob, kSpan, 3.5);
      // Four stubby legs crawling alternately
      oval("G0", 24 + step, 47, 4.5, 3); oval("G2", 24 + step, 46, 3, 1.8);
      oval("G0", 39 - step, 47, 4.5, 3); oval("G2", 39 - step, 46, 3, 1.8);
      oval("G1", 28 - step, 49, 4.5, 3); oval("G2", 28 - step, 48, 3, 1.8);
      oval("G1", 43 + step, 49, 4.5, 3); oval("G2", 43 + step, 48, 3, 1.8);
      // Cute rounded turtle head sticking out left
      oval("G1", 17, 39 + bob, 6.5, 5.5);
      oval("G2", 16, 38 + bob, 5, 4);
      disc("E", 15, 38 + bob, 1.4); dot("W", 14.5, 37.5 + bob);
      line("G0", 12, 41 + bob, 16, 41 + bob);
      // Rounded dome shell with bright yellow star pattern
      for (let y = 21; y <= 44; y++) {
        for (let x = 20; x <= 49; x++) {
          const rx = (x - 34.5) / 14.5, ry = (y - 43) / 21;
          if (rx * rx + ry * ry > 1) continue;
          let c = y < 29 ? "G3" : y < 37 ? "G2" : "G1";
          if (rx > 0.45) c = "G0";
          dot(c, x, y + bob);
        }
      }
      // Yellow star emblem painted atop green shell
      const sx = 34, sy = 31 + bob;
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * Math.PI * 2 / 5;
        line("Y1", sx, sy, sx + Math.cos(a) * 7, sy + Math.sin(a) * 5.5, 2);
      }
      disc("Y2", sx, sy, 2.8);
      // Cream-yellow shell belly rim
      rect("Y0", 20, 42 + bob, 29, 4);
      rect("Y1", 21, 42 + bob, 24, 2);
      // Gloss toy shine
      dot("W", 27, 26 + bob); dot("W", 28, 25 + bob);
    
    flush("K");
    return canvas;
  };
})();
return windup_crawling_turtle_16bit;
},
function(){
const archery_arm_guard_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 64;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#241614",L0:"#4f2b1c",L1:"#7d462b",L2:"#b06c42",L3:"#d99b6a",R0:"#8c1e24",R1:"#d63532",R2:"#ff7061",S0:"#505c70",S1:"#95a3bd",S2:"#dce5f5",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
    else if (!c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const ph = t * Math.PI / 12;
      const sway = Math.round(Math.sin(ph) * 0.8);
      // Curved sturdy brown leather archery arm guard body
      poly("L0", [[19,8 + sway],[44,8 + sway],[48,54 + sway],[16,54 + sway]]);
      poly("L1", [[20,9 + sway],[43,9 + sway],[46,53 + sway],[18,53 + sway]]);
      poly("L2", [[20,9 + sway],[32,9 + sway],[31,53 + sway],[18,53 + sway]]);
      // Raised protective leather ridges and saddle stitch dots
      for (let y = 13; y <= 50; y += 5) {
        dot("L3", 22, y + sway); dot("L3", 41, y + sway);
      }
      line("L3", 24, 12 + sway, 22, 50 + sway);
      // Three bold red leather fastening straps across guard
      const straps = [16, 30, 44];
      const glintIdx = Math.floor(t / 8) % 3;
      straps.forEach((sy, i) => {
        const y = sy + sway;
        rect("R0", 14, y, 36, 6);
        rect("R1", 14, y, 34, 4);
        rect("R2", 15, y, 20, 2);
        // Silver metal buckle clasp glinting cleanly
        rect("S0", 38, y - 1, 8, 8);
        rect(i === glintIdx ? "W" : "S2", 39, y, 6, 6);
        rect("L0", 41, y + 1.5, 2, 3);
        line("S1", 39, y + 3, 44, y + 3);
        if (i === glintIdx && t % 8 < 4) {
          dot("W", 47, y - 2); dot("W", 49, y); dot("W", 47, y + 2);
        }
      });
    
    flush("K");
    return canvas;
  };
})();
return archery_arm_guard_16bit;
},
function(){
const stained_glass_leaf_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 70;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#241b24",R0:"#8c1b22",R1:"#d9322c",R2:"#ff6d54",O0:"#b84514",O1:"#f27f1d",O2:"#ffb84d",Y0:"#c98f14",Y1:"#ffd038",Y2:"#fff299",W:"#ffffff",L:"#2c3040",S:"#b0bccf"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
    else if (!c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const gleam = 14 + (t / 24) * 44;
      // Top silver hanging loop ring
      oval("S", 34.5, 10, 4, 4); oval("", 34.5, 10, 2, 2);
      line("S", 34.5, 13, 34.5, 19);
      // Stained glass autumn maple leaf silhouette with rich red/orange/yellow facets
      const lobes = [
        [[34.5,14],[28,28],[41,28]],
        [[14,27],[28,28],[26,41]],
        [[55,27],[41,28],[43,41]],
        [[16,44],[28,41],[34,53]],
        [[53,44],[41,41],[35,53]],
        [[26,28],[43,28],[42,42],[27,42]]
      ];
      lobes.forEach((pts, i) => {
        const base = i === 0 ? "R1" : i === 5 ? "Y1" : i < 3 ? "O1" : "R1";
        poly(base, pts);
      });
      // Lead-came divider veins & jewel-like bright inner glass facets
      for (let y = 14; y <= 53; y++) {
        for (let x = 14; x <= 55; x++) {
          const g = grid[y * S + x];
          if (!g) continue;
          const shine = Math.abs((x + y * 0.65) - gleam - 22) < 4;
          if (shine) {
            dot(g === "R1" ? "R2" : g === "O1" ? "O2" : "W", x, y);
          } else if (x > 39 && g === "R1") dot("R0", x, y);
          else if (y > 41 && g === "O1") dot("O0", x, y);
        }
      }
      // Crisp lead solder lines separating colored glass panes
      line("L", 34.5, 15, 34.5, 59, 2);
      line("L", 34.5, 36, 15, 28, 1);
      line("L", 34.5, 36, 54, 28, 1);
      line("L", 34.5, 42, 18, 43, 1);
      line("L", 34.5, 42, 51, 43, 1);
      line("L", 28, 28, 41, 28, 1);
      // Leaf glass specular sparkle moving along central vein
      const sy = Math.round(18 + (t / 24) * 32);
      if (grid[sy * S + 34]) {
        dot("W", 34, sy); dot("Y2", 33, sy); dot("Y2", 35, sy);
      }
    
    flush("K");
    return canvas;
  };
})();
return stained_glass_leaf_16bit;
},
function(){
const bamboo_jaw_harp_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1d261a",B0:"#3b592c",B1:"#669142",B2:"#97c462",B3:"#cae89b",C0:"#9c7946",C1:"#d9b272",W:"#ffffff",A1:"#4db8ff",A2:"#b8ebff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
    else if (!c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 20;
      const pull = t < 5 ? t * 1.4 : t < 12 ? Math.sin((t - 5) * 1.8) * 1.5 : 0;
      const vib = (t >= 3 && t < 16) ? Math.sin(t * 2.5) * (1 - (t - 3) / 14) * 2.2 : 0;
      // Expanding blue sound ripple rings when plucked
      if (t >= 3 && t < 17) {
        const r = 4 + (t - 3) * 1.4;
        for (let a = 0; a < Math.PI * 2; a += 0.25) {
          dot(t % 2 ? "A1" : "A2", 34 + Math.cos(a) * r, 32 + Math.sin(a) * r * 0.7);
        }
      }
      // Slender carved green bamboo frame (outer borders with natural node ridges)
      for (let x = 11; x <= 56; x++) {
        const edge = Math.abs(x - 33.5) / 22.5;
        const hw = Math.round(6 - edge * edge * 2.5);
        for (let y = 32 - hw; y <= 32 + hw; y++) {
          // Hollow slit inside center where bamboo reed vibrates
          if (x >= 18 && x <= 48 && Math.abs(y - 32) <= 2) continue;
          let c = y < 30 ? "B3" : y < 33 ? "B2" : y < 36 ? "B1" : "B0";
          if (x === 23 || x === 43) c = "B0";
          dot(c, x, y);
        }
      }
      // Thin vibrating central bamboo tongue reed
      for (let x = 18; x <= 46; x++) {
        const u = (x - 18) / 28;
        const ry = 32 + vib * Math.sin(u * Math.PI);
        dot(vib !== 0 ? "W" : "B3", x, ry);
        dot("B2", x, ry + 1);
      }
      // Pull cord tied to left base end & dangling wooden bead
      const kx = Math.round(11 - pull * 0.7);
      line("C0", 12, 32, kx - 1, 46);
      line("C1", 11, 32, kx - 2, 46);
      disc("C0", kx - 1, 47, 3);
      disc("C1", kx - 1.5, 46.5, 2);
      dot("W", kx - 2, 46);
    
    flush("K");
    return canvas;
  };
})();
return bamboo_jaw_harp_16bit;
},
function(){
const natural_indigo_skein_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#14182e",I0:"#182452",I1:"#233c80",I2:"#3664b8",I3:"#5c9be0",I4:"#9fd2fa",W:"#eaf7ff",T:"#f0e6d2",t:"#c4b293"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
    else if (!c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const gleam = 10 + (t / 24) * 48;
      // Vertically braided twisted indigo cotton yarn skein (long folded hanks, not bowtie)
      const cx = 33.5;
      // Two overlapping twisted rope strands spiralling down length of skein
      for (let i = 0; i <= 56; i++) {
        const u = i / 56;
        const y = 10 + u * 47;
        const env = Math.sin(u * Math.PI);
        const w = 6.5 + env * 3.5;
        for (const strand of [0, 1]) {
          const ph = u * Math.PI * 3 + strand * Math.PI;
          const x = cx + Math.sin(ph) * w;
          const depth = Math.cos(ph);
          const colBase = u < 0.28 ? 0 : u < 0.56 ? 1 : u < 0.8 ? 2 : 3;
          const shadeIdx = Math.min(4, Math.max(0, colBase + (depth > 0.2 ? 1 : 0)));
          const c = ["I0","I1","I2","I3","I4"][shadeIdx];
          for (let dx = -4; dx <= 4; dx++) {
            const px = x + dx;
            let cc = c;
            if (Math.abs(y - gleam) < 3.5 && depth > 0 && dx < 1) cc = shadeIdx >= 3 ? "W" : "I4";
            else if (dx > 2 || depth < -0.3) cc = ["I0","I0","I1","I2","I3"][shadeIdx];
            disc(cc, px, y, 2.5);
          }
          // Fine individual cotton thread twist marks
          if (i % 4 === 0 && depth > -0.1) dot("I0", x, y);
          if (i % 4 === 2 && depth > 0.2) dot("I4", x - 1, y);
        }
      }
      // Top & bottom looped ends of the skein hank
      oval("I0", cx, 12, 8, 4.5); oval("I1", cx, 11, 6, 3); oval("", cx, 11, 3, 1.5);
      oval("I2", cx, 56, 8, 4.5); oval("I3", cx, 56, 6, 3); oval("", cx, 56, 3, 1.5);
      // Cream tie string wrapped neatly near upper third
      rect("t", cx - 9, 25, 18, 4);
      rect("T", cx - 8, 25, 14, 2);
      dot("W", cx - 5, 25);
    
    flush("K");
    return canvas;
  };
})();
return natural_indigo_skein_16bit;
},
function(){
const ceramic_tea_scoop_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1d2429",W0:"#9aa8bd",W1:"#d1dce8",W2:"#eef4fa",Wh:"#ffffff",G0:"#1f5228",G1:"#38823c",G2:"#66b554",G3:"#a6e084"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
    else if (!c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      const glint = (t / 24);
      // Angled glossy white porcelain tea scoop (handle lower-right, curved boat bowl upper-left)
      line("W0", 36, 40, 56, 54, 6);
      line("W1", 36, 39, 55, 53, 5);
      line("W2", 36, 38, 54, 52, 2);
      // Rounded scoop boat dish
      oval("W0", 29, 32, 16, 11);
      oval("W1", 28.5, 31, 15.5, 10);
      oval("W2", 26.5, 29, 13, 8);
      // Inner curved hollow shadow cradling tea leaves
      oval("W0", 28, 30, 12, 7.2);
      oval("W1", 27.5, 29.5, 11, 6.2);
      // Vibrant piled green loose tea leaves inside scoop bowl
      for (let i = 0; i < 18; i++) {
        const lx = 20 + h2(i, 1) * 16;
        const ly = 25 + h2(i, 2) * 8;
        if (Math.hypot((lx - 28) / 10, (ly - 29) / 5.5) > 0.95) continue;
        oval(i % 3 === 0 ? "G0" : i % 3 === 1 ? "G1" : "G2", lx, ly, 2.5, 1.5);
        if (i % 4 === 0) dot("G3", lx - 1, ly - 0.5);
      }
      // Subtle sparkling sheen running along porcelain scoop edge & handle
      const ga = Math.PI * 0.65 + glint * Math.PI * 1.1;
      const sx = 28.5 + Math.cos(ga) * 14.5;
      const sy = 31 + Math.sin(ga) * 9.5;
      dot("Wh", sx, sy);
      if (t % 12 < 6) {
        dot("Wh", sx - 1, sy); dot("Wh", sx + 1, sy);
        dot("Wh", sx, sy - 1); dot("Wh", sx, sy + 1);
      }
      line("Wh", 41, 41, 49, 47);
    
    flush("K");
    return canvas;
  };
})();
return ceramic_tea_scoop_16bit;
},
function(){
const aurora_veil_wave_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#122138",G0:"#1d6b66",G1:"#2cb598",G2:"#6df0c2",G3:"#baffde",P0:"#3b2e7a",P1:"#6d52ba",P2:"#aa8af2",P3:"#e2d4ff",W:"#ffffff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
    else if (!c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 32;
      const ph = t * Math.PI / 16;
      // Sweeping vertical ribbon curtain of jade-green to soft violet aurora waves
      for (let x = 10; x <= 61; x++) {
        const u = (x - 10) / 51;
        const baseWave = 38 + Math.sin(u * Math.PI * 2.1 + ph) * 8 + Math.cos(u * Math.PI * 3.5 - ph) * 3;
        const h = 16 + Math.sin(u * Math.PI) * 12;
        const shimmer = Math.sin(x * 0.6 + ph * 2);
        for (let dy = 0; dy <= h; dy++) {
          const y = Math.round(baseWave - dy);
          if (y < 9 || y > 61) continue;
          const v = dy / h;
          if (shimmer < -0.45 && v > 0.65 && bayer[y & 3][x & 3] < 8) continue;
          let c;
          if (v < 0.14) c = "G3";
          else if (v < 0.34) c = "G2";
          else if (v < 0.56) c = u > 0.65 ? "G1" : "G1";
          else if (v < 0.78) c = "P1";
          else c = "P2";
          if (bayer[y & 3][x & 3] < 4 && v > 0.48 && v < 0.62) c = "P1";
          if (v < 0.08 && shimmer > 0.25) c = "W";
          dot(c, x, y);
        }
      }
      // Subtle floating starlight particles drifting upward through veil
      for (let i = 0; i < 6; i++) {
        const p = ((t + i * 5.3) % 32) / 32;
        const sx = 15 + i * 8 + Math.sin(ph + i) * 3;
        const sy = 56 - p * 40;
        if (sy < 11) continue;
        if (p > 0.3 && p < 0.65) {
          dot("W", sx, sy); dot("P3", sx - 1, sy); dot("P3", sx + 1, sy);
        } else dot("G3", sx, sy);
      }
    
    flush("K");
    return canvas;
  };
})();
return aurora_veil_wave_16bit;
},
function(){
const compact_electric_tug_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 72;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#1d1e2b",Y0:"#b87614",Y1:"#ebb024",Y2:"#ffdc54",Y3:"#fff4a6",B0:"#1a498f",B1:"#3082e8",B2:"#75c8ff",W:"#ffffff",S0:"#2c3242",S1:"#5b657d",S2:"#a6b3cc",G:"#66d9ff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
    else if (!c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 16;
      const bounce = (t % 4 < 2) ? 0 : -1;
      const spin = t % 8;
      // Low bright-yellow port electric tug vehicle chassis facing right
      rect("S0", 12, 44 + bounce, 47, 5);
      rect("S1", 12, 44 + bounce, 45, 2);
      // Flat rear flatbed deck + towing hitch hook left
      rect("Y0", 14, 34 + bounce, 18, 10);
      rect("Y1", 14, 34 + bounce, 17, 9);
      rect("Y2", 14, 34 + bounce, 17, 2);
      rect("S1", 9, 43 + bounce, 5, 3);
      // Compact rounded cab front right
      poly("Y0", [[32,25 + bounce],[48,25 + bounce],[55,34 + bounce],[55,44 + bounce],[32,44 + bounce]]);
      poly("Y1", [[32,26 + bounce],[47,26 + bounce],[54,34 + bounce],[54,43 + bounce],[32,43 + bounce]]);
      poly("Y2", [[33,26 + bounce],[47,26 + bounce],[50,31 + bounce],[33,31 + bounce]]);
      // Front clear windshield glass
      poly("B0", [[35,29 + bounce],[46,29 + bounce],[51,35 + bounce],[35,35 + bounce]]);
      poly("G", [[36,30 + bounce],[45,30 + bounce],[49,34 + bounce],[36,34 + bounce]]);
      line("W", 37, 30 + bounce, 39, 34 + bounce);
      // Spinning blue roof beacon warning light pulsing rays
      rect("S1", 39, 22 + bounce, 5, 3);
      oval("B1", 41.5, 19 + bounce, 3.5, 3);
      dot(spin < 4 ? "W" : "B2", 40.5 + (spin < 4 ? 0 : 2), 18 + bounce);
      if (spin < 3 || (spin >= 4 && spin < 7)) {
        dot("B2", 34, 17 + bounce); dot("W", 49, 17 + bounce);
        dot("B2", 41.5, 12 + bounce);
      }
      // Front headlight glow
      disc("Y3", 55, 39 + bounce, 2.2);
      dot("W", 56, 39 + bounce);
      // Two sturdy black tires with rotating hub spokes
      for (const wx of [22, 46]) {
        disc("S0", wx, 50, 6.5);
        disc("S1", wx, 50, 3.5);
        const a = t * Math.PI / 4;
        dot("S2", wx + Math.cos(a) * 2, 50 + Math.sin(a) * 2);
        dot("S2", wx - Math.cos(a) * 2, 50 - Math.sin(a) * 2);
      }
    
    flush("K");
    return canvas;
  };
})();
return compact_electric_tug_16bit;
},
function(){
const stealth_eye_meter_16bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const grid = new Array(S * S);
  const pal = {K:"#182033",S0:"#54627a",S1:"#8e9cb8",S2:"#ccd6e8",S3:"#f2f6fc",W:"#ffffff",B0:"#1f427a",B1:"#3a7cd4",B2:"#7ec8ff",B3:"#cbf0ff"};
  const p32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    p32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
    else if (!c && xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function oval(c, cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) dot(c, x, y);
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const r = th > 1 ? Math.floor(th / 2) : 0;
    while (true) {
      if (r > 0) disc(c, x0, y0, r); else dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function poly(c, pts) {
    let minY = S, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(c, x, y);
      }
    }
  }
  function flush(ok) {
    px.fill(0);
    const oc = ok ? p32[ok] : 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const g = grid[i];
        if (g) px[i] = p32[g];
        else if (oc && x > 0 && y > 0 && x < S - 1 && y < S - 1) {
          if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) px[i] = oc;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    grid.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 32;
      // Eye slowly blinks closed into stealth state, emits soft blue ring, reopens smoothly
      const close = t < 8 ? 0 : t < 14 ? (t - 8) / 6 : t < 24 ? 1 : (31 - t) / 7;
      const openH = Math.max(1.5, 13 * (1 - close));
      // Expanding stealth blue mist halo ring when hidden (bounded neatly inside canvas)
      if (close > 0.7) {
        const r = 14 + ((t - 12) % 12) * 0.9;
        for (let a = 0; a < Math.PI * 2; a += 0.24) {
          dot(t % 2 ? "B2" : "B3", 33.5 + Math.cos(a) * r, 34 + Math.sin(a) * r);
        }
      }
      // Silver eye emblem silhouette almond shape
      for (let x = 11; x <= 56; x++) {
        const u = (x - 33.5) / 22.5;
        if (Math.abs(u) > 1) continue;
        const arch = (1 - u * u) * openH;
        const top = Math.round(34 - arch);
        const bot = Math.round(34 + arch);
        for (let y = top; y <= bot; y++) {
          const d = Math.hypot(x - 33.5, y - 34);
          if (close > 0.85) { dot("S2", x, y); dot("S0", x, y + 1); }
          else if (d < 8.5) dot(d < 4 ? "K" : d < 6.8 ? "B1" : "B2", x, y);
          else dot(y < 32 ? "S3" : "S2", x, y);
        }
        // Metallic curved eyelid rim
        dot("S0", x, top - 1); dot("S2", x, top);
        dot("S0", x, bot + 1);
        if (close > 0.6) {
          if (x % 6 === 0 && x > 18 && x < 50) line("S0", x, bot, x + (x < 34 ? -2 : 2), bot + 4);
        }
      }
      // Glossy pupil highlight when partially/fully open
      if (close < 0.75) {
        dot("W", 31, 31); dot("W", 32, 31); dot("B3", 31, 32);
      }
      // Gentle stealth diagonal slash wisps right & left
      if (close > 0.5) {
        line("B3", 12, 23, 18, 20);
        line("B3", 50, 46, 56, 43);
      }
    
    flush("K");
    return canvas;
  };
})();
return stealth_eye_meter_16bit;
}
]);
