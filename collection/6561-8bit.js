window.pixelBatch("6561-8bit",[
function(){
const iced_matcha_lemonade_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {G:"#b8d4e8",M:"#3d8033",m:"#78bd52",L:"#f7ca28",l:"#fff08f",S:"#e85648",W:"#ffffff"};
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
      line("S", 12, 6, 15, 2);
      oval("L", 5, 7, 2.5, 2.5); dot("W", 5, 7);
      rect("G", 6, 6, 10, 13);
      rect("M", 7, 8, 8, 4); rect("m", 7, 8, 3, 3);
      rect("L", 7, 12, 8, 6); rect("l", 7, 12, 3, 4);
      dot("W", 9, 17 - (t % 9)); dot("W", 12, 16 - ((t + 4) % 8));
    
    return canvas;
  };
})();
return iced_matcha_lemonade_8bit;
},
function(){
const windup_crawling_turtle_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {G:"#3b8532",g:"#78c74c",Y:"#ffd042",S:"#b8c4d9"};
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
    
      const t = f % 16, st = (t % 8 < 4) ? 0 : 1;
      oval("G", 11, 11, 5.5, 4); oval("g", 10, 10, 4, 2.5);
      dot("Y", 10, 9); dot("Y", 11, 9); dot("Y", 10, 10);
      oval("g", 4, 12, 2.5, 2); dot("S", 3, 12);
      dot("G", 7 + st, 15); dot("G", 14 - st, 15);
      rect("S", 16, 10, 3, 2); if (t % 4 < 2) dot("S", 18, 8); else dot("S", 18, 12);
    
    return canvas;
  };
})();
return windup_crawling_turtle_8bit;
},
function(){
const archery_arm_guard_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {L:"#7d462b",l:"#b87344",R:"#d63532",S:"#dce5f5",W:"#ffffff"};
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
    
      const t = f % 24, g = Math.floor(t / 8) % 3;
      rect("L", 6, 3, 10, 16); rect("l", 7, 3, 4, 16);
      for (let i = 0; i < 3; i++) {
        const y = 5 + i * 5;
        rect("R", 5, y, 12, 2);
        rect(i === g ? "W" : "S", 13, y, 2, 2);
      }
    
    return canvas;
  };
})();
return archery_arm_guard_8bit;
},
function(){
const stained_glass_leaf_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {R:"#d9322c",O:"#f27f1d",Y:"#ffd942",K:"#241b24",S:"#b8c4d9",W:"#ffffff"};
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
      dot("S", 10, 2); dot("S", 11, 2);
      paint([
        "....RRR....",
        "...RRRRR...",
        "OO.OYYYO.OO",
        "OOOOYYOOOOO",
        ".RROOYOORR.",
        "..RRKKKRR..",
        "....KKK....",
        ".....K.....",
        ".....K....."
      ], 5, 5);
      line("K", 10, 6, 10, 18);
      dot("W", 10, 6 + (t % 9));
    
    return canvas;
  };
})();
return stained_glass_leaf_8bit;
},
function(){
const bamboo_jaw_harp_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {B:"#598a3b",b:"#97c962",L:"#c49a5c",C:"#78d8ff",W:"#ffffff"};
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
    
      const t = f % 20, vib = (t >= 3 && t < 13) ? ((t % 2) ? 1 : -1) : 0;
      rect("B", 3, 9, 16, 4); rect("b", 4, 9, 14, 1);
      rect("", 6, 10, 10, 2);
      line(vib ? "W" : "b", 6, 10 + vib, 15, 10);
      line("L", 4, 12, 3, 17); dot("L", 3, 17);
      if (vib) { dot("C", 10, 6); dot("C", 12, 6); dot("C", 10, 15); }
    
    return canvas;
  };
})();
return bamboo_jaw_harp_8bit;
},
function(){
const natural_indigo_skein_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {I:"#1b2e6e",i:"#3b6ec4",B:"#7cb8f5",T:"#f0e6d2"};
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
    
      const t = f % 24, g = 3 + Math.round((t / 24) * 14);
      oval("I", 10.5, 6, 3.5, 3);
      oval("i", 10.5, 11, 4, 4);
      oval("B", 10.5, 16, 3.5, 3);
      rect("T", 7, 9, 7, 2);
      dot("B", 10, g);
    
    return canvas;
  };
})();
return natural_indigo_skein_8bit;
},
function(){
const ceramic_tea_scoop_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {W:"#f0f4fa",S:"#8ca0bd",G:"#3e8738",g:"#8ce05e",Y:"#ffffff"};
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
    
      const t = f % 24, gl = (t % 12 < 6);
      line("S", 11, 12, 18, 17); line("W", 11, 11, 18, 16);
      oval("W", 8, 9, 5, 4); oval("S", 8, 9, 3.5, 2.5);
      oval("G", 8, 9, 2.5, 1.5); dot(gl ? "g" : "Y", 7, 8);
      dot(gl ? "Y" : "S", 14, 13); dot(gl ? "S" : "Y", 17, 16);
    
    return canvas;
  };
})();
return ceramic_tea_scoop_8bit;
},
function(){
const aurora_veil_wave_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {G:"#2cb598",g:"#78f5c7",P:"#8a66e0",p:"#d4c2ff",W:"#ffffff"};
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
    
      const t = f % 32, ph = t * Math.PI / 16;
      for (let x = 2; x <= 19; x++) {
        const y0 = 13 + Math.round(Math.sin(x * 0.4 + ph) * 2.5);
        for (let dy = 0; dy < 7; dy++) dot(dy < 2 ? "g" : dy < 4 ? "G" : dy < 6 ? "P" : "p", x, y0 - dy);
      }
      dot("W", 5 + (t % 12), 6); dot("p", 16 - (t % 10), 4);
    
    return canvas;
  };
})();
return aurora_veil_wave_8bit;
},
function(){
const compact_electric_tug_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {Y:"#f0b824",y:"#ffe470",B:"#3082e8",G:"#8cd8ff",S:"#384052",W:"#ffffff"};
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
    
      const t = f % 16, b = (t % 4 < 2) ? 0 : 1;
      rect("Y", 3, 10 - b, 15, 5); rect("y", 4, 10 - b, 13, 1);
      rect("Y", 10, 6 - b, 6, 5); rect("G", 11, 7 - b, 4, 3);
      dot(t % 8 < 4 ? "W" : "B", 13, 5 - b);
      oval("S", 6, 16, 2, 2); oval("S", 14, 16, 2, 2);
      dot("W", 18, 12 - b);
    
    return canvas;
  };
})();
return compact_electric_tug_8bit;
},
function(){
const stealth_eye_meter_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {S:"#8e9cb8",s:"#e3ecf7",B:"#3b82d4",K:"#182033",C:"#a8e8ff"};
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
    
      const t = f % 32, closed = (t >= 12 && t < 24);
      if (closed) {
        line("S", 3, 11, 18, 11); dot("s", 10, 12);
        for (let a = 0; a < Math.PI * 2; a += 0.8) dot("C", 10.5 + Math.cos(a) * 6.5, 11 + Math.sin(a) * 5.5);
      } else {
        oval("s", 10.5, 10.5, 7, 4);
        oval("B", 10.5, 10.5, 3, 3);
        dot("K", 10, 10); dot("s", 9, 9);
      }
    
    return canvas;
  };
})();
return stealth_eye_meter_8bit;
}
]);
