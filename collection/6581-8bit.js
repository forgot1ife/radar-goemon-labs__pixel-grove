window.pixelBatch("6581-8bit",[
function(){
const glass_dropper_vial_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {B:"#7a401d",b:"#bd7233",L:"#f0efe6",R:"#3a3f4f",G:"#bfe8ff",W:"#ffffff"};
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
    
      const t = f % 24, dy = 13 + Math.round((t / 23) * 5);
      rect("B", 4, 10, 8, 9); rect("b", 5, 10, 3, 8); rect("B", 6, 7, 4, 3);
      rect("L", 5, 13, 6, 4);
      oval("R", 16, 5, 2, 2.5);
      rect("G", 15, 8, 2, 5);
      dot("W", 15, dy); dot("G", 16, dy);
    
    return canvas;
  };
})();
return glass_dropper_vial_8bit;
},
function(){
const countertop_herb_grower_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {W:"#eef3fa",S:"#9eb0c9",L:"#fff6bd",G:"#3d8734",g:"#82d45c",B:"#3894db"};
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
    
      const t = f % 24, sw = (t % 12 < 6) ? 0 : 1;
      rect("W", 4, 3, 14, 2); rect("L", 6, 5, 10, 1); rect("S", 16, 4, 2, 11);
      oval("G", 7 + sw, 11, 2.5, 2); oval("g", 11 - sw, 10, 2.5, 2); oval("G", 13 + sw, 12, 2, 1.5);
      rect("W", 4, 14, 14, 5); rect("B", 9, 16, 4, 1);
    
    return canvas;
  };
})();
return countertop_herb_grower_8bit;
},
function(){
const wooden_spin_dreidel_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {B:"#2c6bc4",G:"#ffd452",W:"#d1944b",Wh:"#ffffff"};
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
    
      const t = f % 24, g = (t % 6 < 3) ? 0 : 1;
      rect("W", 9, 3, 3, 3);
      rect("B", 6, 6, 9, 8); rect("G", 6, 6, 9, 1); rect("G", 6, 13, 9, 1);
      dot("G", 10, 9 + g); dot("Wh", 10 - g, 10);
      line("W", 8, 15, 10, 18); line("W", 12, 15, 10, 18);
    
    return canvas;
  };
})();
return wooden_spin_dreidel_8bit;
},
function(){
const brass_ruler_compass_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {G:"#ebb944",g:"#fff099",S:"#95a3bd",W:"#ffffff"};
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
    
      const t = f % 24, dx = Math.round(Math.sin(t * Math.PI / 12));
      rect("G", 3, 7, 16, 3); dot("W", 4 + (t % 14), 7);
      rect("g", 5, 5, 3, 6); line("S", 6, 11, 6, 17);
      rect("g", 14 + dx, 5, 3, 6); line("S", 15 + dx, 11, 15 + dx, 17);
    
    return canvas;
  };
})();
return brass_ruler_compass_8bit;
},
function(){
const folded_screen_lamp_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {W:"#fff0c7",O:"#f59b2e",M:"#59341d"};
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
    
      const t = f % 28, g = (t % 14 < 7);
      for (let y = 3; y <= 15; y++) rect(g && y > 6 && y < 13 ? "O" : "W", 7 - (y % 2), y, 8 + (y % 2) * 2, 1);
      line("M", 7, 16, 6, 19); line("M", 14, 16, 15, 19);
    
    return canvas;
  };
})();
return folded_screen_lamp_8bit;
},
function(){
const water_wheel_dynamo_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 20;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {B:"#3da2eb",W:"#ffffff",S:"#78859e",Y:"#ffd842",R:"#d94338"};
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
    
      const t = f % 20, a = (t / 20) * Math.PI * 2;
      line("B", 3, 2, 3, 16);
      for (let k = 0; k < 4; k++) {
        const ang = a + k * Math.PI / 2;
        line("B", 8, 10, 8 + Math.cos(ang) * 4, 10 + Math.sin(ang) * 4);
      }
      dot("S", 8, 10);
      line("R", 10, 12, 15, 14);
      oval(t % 6 < 4 ? "Y" : "S", 15.5, 8.5, 2.5, 2.5);
      if (t % 6 < 4) dot("W", 15, 7);
    
    return canvas;
  };
})();
return water_wheel_dynamo_8bit;
},
function(){
const handheld_barcode_wand_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {W:"#aebcd4",w:"#dce4f0",B:"#3082e8",R:"#ff3b45",Wh:"#ffffff"};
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
    
      const t = f % 20, on = (t % 10 < 6);
      if (on) line("R", 2, 7 + (t % 2), 7, 7);
      rect("W", 7, 4, 11, 5); rect("w", 8, 4, 9, 2); rect("B", 12, 4, 4, 1);
      line("W", 13, 9, 16, 17); line("w", 14, 9, 17, 17);
      dot("B", 12, 11);
    
    return canvas;
  };
})();
return handheld_barcode_wand_8bit;
},
function(){
const town_weather_vane_post_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 20;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {S:"#505c70",B:"#3082e8",G:"#ffd45c",W:"#ffffff"};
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
    
      const t = f % 28, dir = Math.sin(t * Math.PI / 14) >= 0 ? 1 : -1;
      rect("S", 9, 5, 2, 13);
      line("S", 4, 9, 15, 9);
      dot(dir > 0 ? "G" : "W", 4, 9); dot(dir > 0 ? "W" : "G", 15, 9);
      oval("B", 9.5, 4, 3, 1.5); dot("G", 9.5 + dir * 4, 4);
    
    return canvas;
  };
})();
return town_weather_vane_post_8bit;
},
function(){
const spring_canal_willows_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {S:"#b8e0fa",W:"#3a8fd6",Wh:"#ffffff",St:"#8c8f9e",G:"#7ec44e",g:"#c4f082"};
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
    
      const t = f % 32, sw = Math.round(Math.sin(t * Math.PI / 16));
      rect("S", 2, 3, 18, 8); rect("St", 2, 11, 5, 8); rect("St", 15, 11, 5, 8);
      rect("W", 7, 11, 8, 8); dot("Wh", 10, 12 + (t % 6));
      for (const x of [3, 6, 15, 18]) line(x % 2 ? "G" : "g", x, 3, x + sw, 11);
    
    return canvas;
  };
})();
return spring_canal_willows_8bit;
},
function(){
const honeycomb_crystal_pad_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 20;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {A:"#b85e16",Y:"#ffcb47",W:"#ffffff"};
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
    
      const t = f % 24, g = Math.floor(t / 6) % 4;
      const cs = [[3,7],[7,4],[11,6],[14,9]];
      cs.forEach(([x, y], i) => {
        rect("A", x, y + 2, 4, 7);
        rect(i === g ? "W" : "Y", x, y, 4, 2);
      });
    
    return canvas;
  };
})();
return honeycomb_crystal_pad_8bit;
}
]);
