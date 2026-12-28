window.pixelBatch("6541-8bit",[
function(){
const silver_compass_amulet_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {S:"#7887a3",s:"#dce5f5",N:"#20366b",B:"#4db8ff",W:"#ffffff",G:"#ffd45c"};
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
    
      const t = f % 32, a = -Math.PI / 2 + (t < 18 ? Math.sin(t * 0.6) * (1 - t / 18) * 1.2 : 0);
      oval("s", 10.5, 4, 2, 2); dot("", 10.5, 4);
      oval("S", 10.5, 12, 7.5, 7.5);
      oval("N", 10.5, 12, 5.5, 5.5);
      line("B", 10.5, 12, 10.5 + Math.cos(a) * 4.5, 12 + Math.sin(a) * 4.5);
      line("s", 10.5, 12, 10.5 - Math.cos(a) * 3.5, 12 - Math.sin(a) * 3.5);
      dot("G", 10.5, 12);
      if (t % 12 < 5) dot("W", 7, 8);
    
    return canvas;
  };
})();
return silver_compass_amulet_8bit;
},
function(){
const opening_pine_cone_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {B:"#4f2b1c",b:"#8c5432",L:"#c98a52",Y:"#f5d08a"};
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
    
      const t = f % 36, open = Math.sin(t * Math.PI / 18) > 0.3 ? 1 : 0;
      rect("B", 10, 2, 2, 2);
      for (let r = 0; r < 5; r++) {
        const w = (r === 0 || r === 4 ? 2 : r === 2 ? 5 : 4) + (open && r > 0 && r < 4 ? 1 : 0);
        const y = 4 + r * 3;
        rect(r % 2 ? "b" : "B", 11 - w, y, w * 2, 3);
        rect("L", 11 - w, y + 1, 2, 1);
        rect("L", 9 + w, y + 1, 2, 1);
        if (open && r > 0 && r < 4) dot("Y", 10 + (r % 2), y);
      }
    
    return canvas;
  };
})();
return opening_pine_cone_8bit;
},
function(){
const wooden_butter_paddle_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {W:"#9e6330",w:"#d99b56",L:"#ffe2a6",Wh:"#ffffff"};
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
    
      const t = f % 24, sw = (t % 12 < 6) ? 0 : 1, g = 4 + Math.round((t / 24) * 10);
      // Two grooved paddles side by side
      for (const ox of [4, 11]) {
        rect("w", ox, 3 + sw, 6, 9);
        rect("W", ox + 2, 3 + sw, 1, 9);
        rect("W", ox + 4, 3 + sw, 1, 9);
        rect("L", ox, 3 + sw, 1, 8);
        rect("W", ox + 2, 12 + sw, 2, 6);
        dot(g > 6 && g < 11 ? "Wh" : "L", ox + 1, g);
      }
    
    return canvas;
  };
})();
return wooden_butter_paddle_8bit;
},
function(){
const moss_shell_hermit_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {M:"#3d7835",m:"#78bd56",S:"#a67d5e",R:"#e04338",r:"#ff8066",W:"#ffffff",K:"#1f1424"};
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
    
      const t = f % 20, st = (t % 10 < 5) ? 0 : 1;
      // Mossy spiral shell
      oval("S", 13, 11, 5.5, 5.5);
      oval("M", 13, 8, 5.5, 3);
      dot("m", 11, 7); dot("m", 13, 4); dot("m", 15, 6);
      // Red hermit crab head, eye stalks & claw
      rect("R", 5, 11, 5, 4);
      dot("W", 5, 8); dot("K", 5, 9); dot("W", 8, 8); dot("K", 8, 9);
      rect("R", 2, 13 - st, 3, 3); dot("r", 3, 13 - st);
      dot("R", 7 + st, 16); dot("R", 11 - st, 16); dot("R", 15 + st, 16);
    
    return canvas;
  };
})();
return moss_shell_hermit_8bit;
},
function(){
const glassblower_artisan_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {H:"#5c3828",F:"#f2c5a0",G:"#8cd8ff",A:"#4f6982",S:"#b0bac9",O:"#ff6e1f",Y:"#ffe866",W:"#ffffff"};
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
    
      const t = f % 24, r = 2.2 + Math.sin(t * Math.PI / 12) * 0.9;
      rect("H", 4, 3, 6, 3); rect("F", 4, 6, 6, 4);
      rect("G", 5, 7, 4, 1);
      rect("A", 4, 10, 6, 8);
      // Blowpipe & glowing molten glass bulb
      line("S", 9, 9, 16, 13);
      oval("O", 16.5, 13.5, r + 0.5, r + 0.5);
      oval("Y", 16.5, 13.5, r - 0.6, r - 0.6);
      dot("W", 16, 13);
    
    return canvas;
  };
})();
return glassblower_artisan_8bit;
},
function(){
const notification_mute_bell_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 20;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {S:"#7a879e",s:"#d6e0f0",W:"#ffffff",R:"#e63946"};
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
    
      const t = f % 36, sh = (t >= 10 && t < 16) ? ((t % 2) ? 1 : -1) : 0;
      paint([
        "...ss...",
        "..sSSs..",
        ".sSSSSs.",
        ".sSSSSs.",
        ".sSSSSs.",
        "ssSSSSss",
        "...SS..."
      ], 6 + sh, 6);
      dot("W", 7 + sh, 9);
      const ex = 3 + (t < 24 ? 13 : Math.round(((t - 23) / 13) * 13));
      line("W", 3, 3, ex, ex);
      line("R", 3, 4, ex - 1, ex);
      line("R", 4, 3, ex, ex - 1);
    
    return canvas;
  };
})();
return notification_mute_bell_8bit;
},
function(){
const floating_sea_angel_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {C:"#6db8f5",c:"#c7ebff",W:"#ffffff",O:"#ff7b29",K:"#1f243b"};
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
    
      const t = f % 20, fl = Math.round(Math.sin(t * Math.PI / 10) * 2), bob = Math.round(Math.cos(t * Math.PI / 10));
      // Flapping wings
      oval("c", 5, 9 + fl + bob, 3, 2); oval("c", 16, 9 + fl + bob, 3, 2);
      // Translucent sea angel body + orange core
      oval("C", 10.5, 6 + bob, 3, 3); dot("O", 8, 3 + bob); dot("O", 13, 3 + bob);
      dot("K", 9, 6 + bob); dot("K", 12, 6 + bob);
      oval("C", 10.5, 13 + bob, 3, 5);
      oval("O", 10.5, 12 + bob, 1.5, 2.5);
      dot("W", 9, 10 + bob);
    
    return canvas;
  };
})();
return floating_sea_angel_8bit;
},
function(){
const roasted_chestnut_bag_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 20;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {P:"#a87446",p:"#d9a878",R:"#d63532",C:"#6b2919",Y:"#ffe066",W:"#ffffff"};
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
    
      const t = f % 30, dy = (t % 10) < 5 ? 0 : 1;
      dot("W", 7, 2 + dy); dot("W", 11, 3 - dy);
      oval("C", 7, 8, 2.5, 2); dot("Y", 7, 8);
      oval("C", 12, 8, 2.5, 2); dot("Y", 12, 8);
      oval("C", 9.5, 6, 2.5, 2); dot("Y", 10, 6);
      paint([
        "ppppPPPPPPP",
        "pppPPPPPPPP",
        ".ppPPPPPPP.",
        ".RRRRRRRRR.",
        "..pPPPPPP..",
        "..pPPPPPP..",
        "...PPPPP..."
      ], 4, 10);
    
    return canvas;
  };
})();
return roasted_chestnut_bag_8bit;
},
function(){
const cupped_blowing_lips_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {R:"#d9384d",r:"#ff7585",K:"#4a1021",W:"#ffffff",B:"#52b8f5"};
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
    
      const t = f % 24, ph = t * Math.PI / 12;
      paint([
        "..RRR..",
        ".RrrRR.",
        "RRrKKKR",
        ".RrrRR.",
        "..RRR.."
      ], 2, 8);
      dot("W", 4, 9);
      for (let i = 0; i < 8; i++) {
        const x = 10 + i * 1.25;
        const y = 10 + Math.round(Math.sin(i * 0.9 - ph) * (1 + i * 0.35));
        dot(i % 2 ? "W" : "B", x, y);
      }
      dot("B", 18, 7 + (t % 4 < 2 ? 0 : 1));
    
    return canvas;
  };
})();
return cupped_blowing_lips_8bit;
},
function(){
const portable_uv_wand_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {W:"#edf3fa",B:"#2e72e3",V:"#8c66ff",v:"#d6c4ff",Wh:"#ffffff"};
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
    
      const t = f % 24, scan = 9 + (t % 9);
      // UV downward light band
      for (let y = 8; y <= 17; y++) {
        for (let x = 4; x <= 14; x++) {
          if (y === scan) dot("Wh", x, y);
          else if ((x + y + t) % 2 === 0) dot(y < 12 ? "v" : "V", x, y);
        }
      }
      // Wand body
      rect("W", 3, 4, 11, 3);
      rect("B", 13, 4, 6, 3);
      dot(t % 8 < 4 ? "Wh" : "B", 16, 5);
      rect("V", 4, 7, 9, 1);
    
    return canvas;
  };
})();
return portable_uv_wand_8bit;
}
]);
