window.pixelBatch("6531-8bit",[
function(){
const tin_drummer_bear_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {B:"#8c4c2e",b:"#d48c58",K:"#241821",R:"#d93532",U:"#3062a8",G:"#f5c742",W:"#fffaf0"};
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > S - 2 || yi < 1 || yi > S - 2) return;
    if (!c) { ctx.clearRect(xi, yi, 1, 1); return; }
    ctx.fillStyle = pal[c];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") dot(r[i], ox + i, oy + j);
    }
  }
  function line(c, x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(c, x, y);
  }
  
  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 16, hitL = t < 8 ? 1 : 0, hitR = t >= 8 ? 1 : 0;
      // Ears & head
      paint([
        ".BB....BB.",
        "BbBBBBBBbB",
        ".BbKbKbKb.",
        "..bBKKBb..",
        "..bbbbbb.."
      ], 6, 2);
      // Wind-up key left
      rect("G", 3, 10, 2, 1); dot("G", 2, 9); dot("G", 2, 11);
      // Red vest & striped drum
      paint([
        ".RRRRRR.",
        ".RRGRRR.",
        "RWRWRWRW",
        "RWRWRWRW",
        ".GGGGGG.",
        ".UU..UU.",
        ".RR..RR."
      ], 7, 7);
      // Legs & feet
      rect("U", 8, 14, 2, 4); rect("U", 12, 14, 2, 4);
      rect("R", 7, 18, 3, 2); rect("R", 12, 18, 3, 2);
      // Drumsticks alternating
      line("R", 6, 9, 4, 8 + hitL * 2); dot("W", 8, 9 + hitL);
      line("R", 15, 9, 17, 8 + hitR * 2); dot("W", 13, 9 + hitR);
      if (t % 8 === 1) dot("G", hitL ? 8 : 13, 7);
    
    return canvas;
  };
})();
return tin_drummer_bear_8bit;
},
function(){
const bouldering_crash_pad_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {B:"#2868c7",b:"#63a6f5",O:"#e0621e",o:"#ff9c4d",S:"#384052",W:"#ffffff",G:"#cfd6e0"};
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > S - 2 || yi < 1 || yi > S - 2) return;
    if (!c) { ctx.clearRect(xi, yi, 1, 1); return; }
    ctx.fillStyle = pal[c];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") dot(r[i], ox + i, oy + j);
    }
  }
  function line(c, x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(c, x, y);
  }
  
  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, dip = (t >= 2 && t <= 7) ? 1 : 0;
      // Diamond two-fold crash pad
      for (let x = 3; x <= 18; x++) {
        const d = Math.abs(x - 10.5);
        const top = Math.round(6 + d * 0.45 + (d < 3 ? dip : 0));
        const bot = Math.round(14 - d * 0.45);
        for (let y = top; y <= bot; y++) dot(x < 10 ? (y < top + 2 ? "b" : "B") : x > 11 ? (y < top + 2 ? "o" : "O") : "S", x, y);
        rect(x < 11 ? "B" : "O", x, bot + 1, 1, 3);
      }
      dot("G", 7, 14); dot("G", 14, 14);
      if (t >= 1 && t <= 11) {
        const u = Math.round((t - 1) * 0.4);
        dot("W", 9, 6 - u); dot("W", 12, 5 - u);
      }
    
    return canvas;
  };
})();
return bouldering_crash_pad_8bit;
},
function(){
const woven_straw_star_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {S:"#9e6e24",Y:"#f0c85d",y:"#ffeb99",R:"#d93532"};
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > S - 2 || yi < 1 || yi > S - 2) return;
    if (!c) { ctx.clearRect(xi, yi, 1, 1); return; }
    ctx.fillStyle = pal[c];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") dot(r[i], ox + i, oy + j);
    }
  }
  function line(c, x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(c, x, y);
  }
  
  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 32, ang = Math.sin(t * Math.PI / 16) * 0.25;
      const cx = 10.5, cy = 11;
      for (let k = 0; k < 8; k++) {
        const a = ang + k * Math.PI / 4, r = k % 2 ? 6.5 : 8.5;
        line(k % 2 ? "S" : "Y", cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        dot("R", cx + Math.cos(a) * (r * 0.6), cy + Math.sin(a) * (r * 0.6));
      }
      oval("y", cx, cy, 2, 2); dot("R", cx, cy);
      dot("R", cx, 2);
    
    return canvas;
  };
})();
return woven_straw_star_8bit;
},
function(){
const ceramic_udu_shaker_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {C:"#6e3220",c:"#c25f3b",L:"#f2e1c4",H:"#241313",O:"#ff9c2b",W:"#fff6d1"};
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > S - 2 || yi < 1 || yi > S - 2) return;
    if (!c) { ctx.clearRect(xi, yi, 1, 1); return; }
    ctx.fillStyle = pal[c];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") dot(r[i], ox + i, oy + j);
    }
  }
  function line(c, x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(c, x, y);
  }
  
  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 20, dx = Math.round(Math.sin(t * Math.PI / 10));
      rect("C", 8 + dx, 3, 5, 3); dot("H", 10 + dx, 3);
      oval("c", 10.5 + dx, 12, 6, 6);
      oval("C", 13 + dx, 13, 3.5, 4.5);
      // Tribal cream zigzag
      for (let x = 6; x <= 14; x += 2) dot("L", x + dx, 12 + ((x % 4) ? 1 : -1));
      oval("H", 13 + dx, 10, 1.5, 1.5);
      dot("W", 8 + dx, 9);
      if (t % 10 < 5) { dot("O", t < 10 ? 3 : 18, 9 - (t % 5)); }
    
    return canvas;
  };
})();
return ceramic_udu_shaker_8bit;
},
function(){
const bundled_cinnamon_bark_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {B:"#5c2418",b:"#a84b26",L:"#d98650",T:"#cfa55c",Y:"#ffe478",W:"#ffffff"};
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > S - 2 || yi < 1 || yi > S - 2) return;
    if (!c) { ctx.clearRect(xi, yi, 1, 1); return; }
    ctx.fillStyle = pal[c];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") dot(r[i], ox + i, oy + j);
    }
  }
  function line(c, x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(c, x, y);
  }
  
  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 30;
      for (let i = 0; i < 3; i++) {
        line("B", 4 + i * 2, 13 + i * 2, 14 + i * 2, 5 + i * 2);
        line("b", 4 + i * 2, 12 + i * 2, 14 + i * 2, 4 + i * 2);
        dot("L", 4 + i * 2, 12 + i * 2);
      }
      // Twine knot
      line("T", 8, 7, 14, 13); line("T", 9, 7, 15, 13);
      dot("T", 11, 12); dot("T", 9, 15); dot("T", 13, 15);
      // Rising scent spark
      const p = (t % 15) / 14;
      dot(p < 0.5 ? "W" : "Y", 7 + Math.round(Math.sin(t * 0.6)), 8 - Math.round(p * 5));
      dot("Y", 15, 6 - Math.round(((t + 7) % 15) / 4));
    
    return canvas;
  };
})();
return bundled_cinnamon_bark_8bit;
},
function(){
const enamel_soap_bucket_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 20;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {W:"#f0f5fc",S:"#9ab0cc",B:"#2670cc",C:"#75c8ff",H:"#ba7d48",M:"#66738c"};
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > S - 2 || yi < 1 || yi > S - 2) return;
    if (!c) { ctx.clearRect(xi, yi, 1, 1); return; }
    ctx.fillStyle = pal[c];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") dot(r[i], ox + i, oy + j);
    }
  }
  function line(c, x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(c, x, y);
  }
  
  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, b = Math.round(Math.sin(t * Math.PI / 12));
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.25) dot("M", 9.5 + Math.cos(a) * 6, 7 + Math.sin(a) * 5);
      rect("H", 8, 2, 4, 1);
      paint([
        "BBBBBBBBBBBB",
        "BCCWCCCCCCCB",
        "BBBBBBBBBBBB",
        "WWWWWWWWWSSS",
        "WWWWWWWWWSSS",
        ".WWWWWWWWSS.",
        ".WWWWWWWWSS.",
        ".WWWWWWWWSS.",
        "..BBBBBBBB.."
      ], 4, 7);
      dot("W", 7, 6 + b); dot("C", 8, 5 + b); dot("W", 11, 6 - b);
    
    return canvas;
  };
})();
return enamel_soap_bucket_8bit;
},
function(){
const moon_crescent_wave_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {B:"#1f6bc7",C:"#66ccff",W:"#ffffff"};
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > S - 2 || yi < 1 || yi > S - 2) return;
    if (!c) { ctx.clearRect(xi, yi, 1, 1); return; }
    ctx.fillStyle = pal[c];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") dot(r[i], ox + i, oy + j);
    }
  }
  function line(c, x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(c, x, y);
  }
  
  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 18, dx = Math.round(Math.sin(t * Math.PI / 9));
      for (let y = 3; y <= 18; y++) {
        for (let x = 6; x <= 19; x++) {
          const d1 = Math.hypot(x - (8 + dx), y - 10.5);
          const d2 = Math.hypot(x - (5 + dx), y - 10.5);
          if (d1 <= 9 && d2 >= 6.8 && x >= 8 + dx) dot(d1 > 7.6 ? "W" : d2 < 7.8 ? "B" : "C", x, y);
        }
      }
      dot("C", 3 + (t % 4), 7); dot("W", 4 + ((t + 2) % 4), 11); dot("C", 3 + ((t + 1) % 4), 15);
    
    return canvas;
  };
})();
return moon_crescent_wave_8bit;
},
function(){
const mountain_cable_basket_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {S:"#505c70",s:"#a8b4cf",Y:"#f0b824",y:"#ffe470",B:"#7d4d2a",C:"#d8f0ff"};
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > S - 2 || yi < 1 || yi > S - 2) return;
    if (!c) { ctx.clearRect(xi, yi, 1, 1); return; }
    ctx.fillStyle = pal[c];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") dot(r[i], ox + i, oy + j);
    }
  }
  function line(c, x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(c, x, y);
  }
  
  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, sw = Math.round(Math.sin(t * Math.PI / 12));
      line("S", 2, 6, 19, 3);
      rect("s", 9 + sw, 4, 3, 2);
      line("S", 10 + sw, 6, 10 + sw, 10);
      paint([
        "YYYYYYYYYY",
        "Y........Y",
        "Y.B.B.B..Y",
        "YYYYYYYYYY",
        "yyyyYYYYYY",
        ".YYYYYYYY."
      ], 6 + sw, 10);
      dot("C", 18 - (t % 12), 13);
    
    return canvas;
  };
})();
return mountain_cable_basket_8bit;
},
function(){
const poison_vial_warning_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {F:"#784d96",f:"#c49ce0",D:"#241133",P:"#a63be0",W:"#fff2ff",G:"#99e858"};
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > S - 2 || yi < 1 || yi > S - 2) return;
    if (!c) { ctx.clearRect(xi, yi, 1, 1); return; }
    ctx.fillStyle = pal[c];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") dot(r[i], ox + i, oy + j);
    }
  }
  function line(c, x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(c, x, y);
  }
  
  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24;
      oval("F", 10.5, 10.5, 8.5, 8.5);
      oval("D", 10.5, 10.5, 6.5, 6.5);
      dot("f", 6, 5); dot("f", 5, 6);
      // Purple poison drop
      paint([
        "..P..",
        ".PPP.",
        "PPWPP",
        "PPPPP",
        ".PPP."
      ], 8, 8);
      const p = (t % 12) / 11;
      dot("G", 7, 14 - Math.round(p * 6));
      dot("G", 14, 13 - Math.round(((t + 6) % 12) / 2));
    
    return canvas;
  };
})();
return poison_vial_warning_8bit;
},
function(){
const wooden_ferry_pier_hut_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 20;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {R:"#2b498c",r:"#6692d6",W:"#5ca5c9",w:"#a6dcf0",D:"#262d47",Y:"#ffd85c",P:"#8f5d38",F:"#e8463e",Wh:"#ffffff"};
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > S - 2 || yi < 1 || yi > S - 2) return;
    if (!c) { ctx.clearRect(xi, yi, 1, 1); return; }
    ctx.fillStyle = pal[c];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) dot(c, i, j);
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") dot(r[i], ox + i, oy + j);
    }
  }
  function line(c, x0, y0, x1, y1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      dot(c, x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) dot(c, x, y);
  }
  
  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    
      const t = f % 24, fl = (t % 8 < 4) ? 0 : 1;
      line("Wh", 9, 2, 9, 5); rect("F", 10, 2 + fl, 4, 2);
      paint([
        "......RR......",
        "....RRRRRR....",
        "..rrRRRRRRRR..",
        "RRRRRRRRRRRRRR"
      ], 3, 4);
      paint([
        ".wWWDDDDWWWWW.",
        ".wWWYYYYWWWhW.",
        ".wWWDDDDWWFWW.",
        ".WWWWWWWWWWWW.",
        "PPPPPPPPPPPPPP",
        ".P....PP....P."
      ], 3, 8);
      dot("F", 12, 9); dot("Wh", 13, 9);
      rect("P", 3, 14, 14, 2);
    
    return canvas;
  };
})();
return wooden_ferry_pier_hut_8bit;
}
]);
