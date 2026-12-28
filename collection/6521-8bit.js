window.pixelBatch("6521-8bit",[
function(){
const wooden_marble_solitaire_8bit = (() => {
  const palette = {"d":"#59321b","w":"#cf8f52","b":"#2e7ee0","r":"#e03838","g":"#47b554","y":"#f0b526","h":"#ffffff"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  function dot(x, y, ch) {
    if (ch === "." || ch === " " || !palette[ch]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > 20 || yi < 1 || yi > 20) return;
    ctx.fillStyle = palette[ch];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }
  function box(x, y, w, h, ch) {
    const c = palette[ch];
    if (!c) return;
    ctx.fillStyle = c;
    const x0 = Math.max(1, Math.round(x)), y0 = Math.max(1, Math.round(y));
    const x1 = Math.min(21, Math.round(x + w)), y1 = Math.min(21, Math.round(y + h));
    if (x1 > x0 && y1 > y0) ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  function disc(cx, cy, r, ch) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.15) dot(x, y, ch);
      }
    }
  }
  function line(x0, y0, x1, y1, ch) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      dot(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, ch);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);

    const t = frame % 36;
    const p = t < 20 ? t / 20 : 1;
    const bx = Math.round(6 + p * 10);
    const by = Math.round(12 - Math.sin(p * Math.PI) * 7);
    // Wooden circular solitaire board
    for (let y = 9; y <= 18; y++) {
      for (let x = 3; x <= 19; x++) {
        if (Math.hypot((x - 11) / 8, (y - 14) / 4.5) <= 1.0) dot(x, y, y > 16 ? "d" : "w");
      }
    }
    // Colorful glass marbles
    disc(11, 13, 1.2, "r");
    disc(7, 15, 1.2, "g");
    disc(15, 15, 1.2, "y");
    disc(11, 10, 1.2, "g");
    // Jumping blue hero marble!
    disc(bx, by, 1.3, "b"); dot(bx, by - 1, "h");

    return canvas;
  };
})();
return wooden_marble_solitaire_8bit;
},
function(){
const vintage_ink_blotter_8bit = (() => {
  const palette = {"d":"#4d2a16","w":"#b5733e","h":"#e3a668","p":"#f0ead8","b":"#26386e"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  function dot(x, y, ch) {
    if (ch === "." || ch === " " || !palette[ch]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > 20 || yi < 1 || yi > 20) return;
    ctx.fillStyle = palette[ch];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }
  function box(x, y, w, h, ch) {
    const c = palette[ch];
    if (!c) return;
    ctx.fillStyle = c;
    const x0 = Math.max(1, Math.round(x)), y0 = Math.max(1, Math.round(y));
    const x1 = Math.min(21, Math.round(x + w)), y1 = Math.min(21, Math.round(y + h));
    if (x1 > x0 && y1 > y0) ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  function disc(cx, cy, r, ch) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.15) dot(x, y, ch);
      }
    }
  }
  function line(x0, y0, x1, y1, ch) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      dot(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, ch);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);

    const t = frame % 36;
    const sw = (t % 18 < 9) ? 0 : 1;
    // Turned handle knob
    disc(11, 4, 2.2, "w");
    box(10, 6, 2, 4, "h");
    // Wide rocking wooden arch & crisp white blotter pad!
    paint([
      "....hhhhhhhhhh....",
      "..wwwwwwwwwwwwww..",
      ".wwwwwwwwwwwwwwww.",
      "ppppppbbpppppppppp",
      "..ppppbbbppppppp.."
    ], 2, 11 + sw);

    return canvas;
  };
})();
return vintage_ink_blotter_8bit;
},
function(){
const sliding_wood_tea_tray_8bit = (() => {
  const palette = {"d":"#2e160d","w":"#733f22","h":"#bd7341","y":"#f0be59"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  function dot(x, y, ch) {
    if (ch === "." || ch === " " || !palette[ch]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > 20 || yi < 1 || yi > 20) return;
    ctx.fillStyle = palette[ch];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }
  function box(x, y, w, h, ch) {
    const c = palette[ch];
    if (!c) return;
    ctx.fillStyle = c;
    const x0 = Math.max(1, Math.round(x)), y0 = Math.max(1, Math.round(y));
    const x1 = Math.min(21, Math.round(x + w)), y1 = Math.min(21, Math.round(y + h));
    if (x1 > x0 && y1 > y0) ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  function disc(cx, cy, r, ch) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.15) dot(x, y, ch);
      }
    }
  }
  function line(x0, y0, x1, y1, ch) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      dot(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, ch);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);

    const t = frame % 48;
    const sh = 4 + Math.floor((t / 48) * 14);
    paint([
      ".....hhhhhhhhhhhh",
      "...hhwwdwwwwdwwhh",
      "..hhwwwwwdwwwwwh.",
      ".hhwwdwwwwdwwwh..",
      "dddddddddddddd...",
      "ddddwwwwwwdddd...",
      "dddddddddddddd..."
    ], 2, 8);
    dot(sh, 10, "y");

    return canvas;
  };
})();
return sliding_wood_tea_tray_8bit;
},
function(){
const bimetallic_strip_coil_8bit = (() => {
  const palette = {"m":"#9eb0c9","w":"#eef5fc","c":"#e8883e","r":"#db3232","d":"#4d5973"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  function dot(x, y, ch) {
    if (ch === "." || ch === " " || !palette[ch]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > 20 || yi < 1 || yi > 20) return;
    ctx.fillStyle = palette[ch];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }
  function box(x, y, w, h, ch) {
    const c = palette[ch];
    if (!c) return;
    ctx.fillStyle = c;
    const x0 = Math.max(1, Math.round(x)), y0 = Math.max(1, Math.round(y));
    const x1 = Math.min(21, Math.round(x + w)), y1 = Math.min(21, Math.round(y + h));
    if (x1 > x0 && y1 > y0) ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  function disc(cx, cy, r, ch) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.15) dot(x, y, ch);
      }
    }
  }
  function line(x0, y0, x1, y1, ch) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      dot(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, ch);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);

    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    disc(11, 11, 8.0, "m");
    disc(11, 11, 6.2, "w");
    // Clean crisp iconic bimetallic spiral coil!
    paint([
      "...ccccc...",
      "..cmmmmm...",
      ".cm.....c..",
      ".cm..c..c..",
      ".cm.cmc.c..",
      ".c..c...c..",
      "..c.mmmcc..",
      "...ccccc..."
    ], 6, 7);
    line(11, 11, 11 + Math.cos(ph) * 5.2, 11 + Math.sin(ph) * 5.2, "r");
    dot(11, 11, "d");

    return canvas;
  };
})();
return bimetallic_strip_coil_8bit;
},
function(){
const pocket_metronome_clip_8bit = (() => {
  const palette = {"k":"#262838","m":"#6b738f","s":"#122436","a":"#5ee0ff","r":"#eb3838"};

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  function dot(x, y, ch) {
    if (ch === "." || ch === " " || !palette[ch]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || xi > 20 || yi < 1 || yi > 20) return;
    ctx.fillStyle = palette[ch];
    ctx.fillRect(xi, yi, 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }
  function box(x, y, w, h, ch) {
    const c = palette[ch];
    if (!c) return;
    ctx.fillStyle = c;
    const x0 = Math.max(1, Math.round(x)), y0 = Math.max(1, Math.round(y));
    const x1 = Math.min(21, Math.round(x + w)), y1 = Math.min(21, Math.round(y + h));
    if (x1 > x0 && y1 > y0) ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  function disc(cx, cy, r, ch) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.15) dot(x, y, ch);
      }
    }
  }
  function line(x0, y0, x1, y1, ch) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      dot(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, ch);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);

    const t = frame % 24;
    const pos = t < 12 ? (t / 12) : (1 - (t - 12) / 12);
    const beat = (t <= 2 || t >= 22 || (t >= 11 && t <= 13));
    box(7, 2, 8, 4, "m");
    box(5, 5, 12, 13, "k");
    box(7, 7, 8, 5, "s");
    // Sliding blue digital tempo bar!
    box(8 + Math.round(pos * 5), 7, 2, 5, "a");
    dot(8, 14, "m"); dot(11, 14, "m"); dot(14, 14, "m");
    dot(11, 16, beat ? "r" : "m");

    return canvas;
  };
})();
return pocket_metronome_clip_8bit;
},
function(){
const harbor_tide_gauge_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {K:"#1d243b",W:"#f8f6ee",S:"#a0aab8",R:"#e84339",r:"#ff8070",M:"#a86c3c",B:"#2674b8",C:"#7fd4ff"};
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
    
      const t = f % 24, wl = 15 + Math.round(Math.sin(t * Math.PI / 12));
      // Striped pillar
      paint([
        "..MM..",
        ".MMMM.",
        ".WWWW.",
        ".KKKK.",
        ".WWWW.",
        ".KKKK.",
        ".WWWW.",
        ".KKKK.",
        ".WWWW.",
        ".KKKK."
      ], 7, 3);
      rect("S", 10, 5, 1, 9);
      // Red float bobbing at waterline
      rect("R", 12, wl - 2, 4, 2); dot("r", 13, wl - 2); dot("R", 11, wl - 1);
      // Blue harbor wave
      for (let x = 2; x <= 19; x++) {
        const y = wl + Math.round(Math.sin(x * 0.7 + t * Math.PI / 6) * 0.7);
        dot("C", x, y); rect("B", x, y + 1, 1, 18 - y);
      }
      if (t % 12 < 5) dot("W", 5, wl - 1);
      else dot("W", 16, wl - 1);
    
    return canvas;
  };
})();
return harbor_tide_gauge_8bit;
},
function(){
const moonlit_windy_meadow_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {N:"#1d274d",B:"#314578",M:"#dce6f5",W:"#ffffff",G:"#2c544a",g:"#66a388",L:"#a6d6b5",Y:"#faf0a0"};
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
    
      const t = f % 36, ph = t * Math.PI / 18;
      rect("N", 2, 3, 18, 16); rect("N", 3, 2, 16, 18);
      rect("B", 2, 10, 18, 6);
      // Silver moon
      oval("M", 13, 7, 3, 3); dot("W", 12, 6); dot("B", 14, 8);
      // Waving meadow grass
      rect("G", 2, 15, 18, 4); rect("G", 3, 19, 16, 1);
      for (let i = 0; i < 8; i++) {
        const bx = 3 + i * 2, sway = Math.round(Math.sin(ph - i * 0.7));
        dot("g", bx, 14); dot("L", bx + sway, 13);
        if (i % 2 === 0) dot("W", bx + sway, 12);
      }
      // Stars & firefly
      dot((t % 12 < 6) ? "W" : "M", 5, 5);
      dot((t % 18 < 9) ? "Y" : "W", 6 + Math.round(Math.sin(ph) * 4), 10 + Math.round(Math.cos(ph)));
      dot("Y", 15 + Math.round(Math.cos(ph) * 2), 11);
    
    return canvas;
  };
})();
return moonlit_windy_meadow_8bit;
},
function(){
const amber_resin_platform_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 20;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {R:"#4a3c42",r:"#7a6966",A:"#c25216",O:"#f0901e",Y:"#ffd95c",W:"#fff9c4",G:"#5c9646"};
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
    
      const t = f % 24, p = Math.sin(t * Math.PI / 12) > 0;
      paint([
        "....OOOOOO....",
        "..OOYYYYYYOO..",
        ".OYYYYWWYYYYO.",
        "OOOOOOYYOOOOOO",
        "AAAAOAAAAOAAAA",
        ".RAA.RAAA.AAR.",
        ".RRRRrRRRrrRR.",
        ".RrrRRRRRRRrr.",
        "..RRRRRRRRRR..",
        "...RRRRRRRR..."
      ], 3, 5);
      dot("G", 3, 10); dot("G", 16, 10);
      dot("A", 5, 10); dot("A", 10, 11); dot("A", 14, 10);
      dot(p ? "W" : "Y", 7, 8);
      dot(p ? "Y" : "W", 12, 8);
      dot(p ? "Y" : "O", 9, 10);
    
    return canvas;
  };
})();
return amber_resin_platform_8bit;
},
function(){
const pleated_sailor_beret_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {W:"#ffffff",C:"#d9e5f5",S:"#9ab0cc",N:"#233b75",n:"#4466ab",G:"#ffd452"};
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
    
      const t = f % 24, w1 = Math.round(Math.sin(t * Math.PI / 12));
      // Beret dome
      paint([
        ".....WWWW.....",
        "..WWWWWWCCWW..",
        ".WWWWWWSWWWCC.",
        ".WWCWWWSWCCSC.",
        "..SWWWWWWCCS..",
        "...NNNNNNNN...",
        "...nNNGGNNn..."
      ], 2, 4);
      dot("S", 7, 4); dot("G", 7, 10);
      // Fluttering navy ribbons
      line("N", 13, 10, 15 + w1, 16);
      line("n", 14, 10, 16 + w1, 16);
      line("N", 15, 10, 18 + w1, 15);
      dot("G", 15 + w1, 15); dot("G", 18 + w1, 14);
    
    return canvas;
  };
})();
return pleated_sailor_beret_8bit;
},
function(){
const spiced_chai_glass_8bit = (() => {
  const canvas = document.createElement("canvas");
  const S = 22;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {G:"#9eb8cf",W:"#ffffff",T:"#b57343",t:"#e8b57d",C:"#7a331d",S:"#4a1f16",U:"#e8eef5"};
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
    
      const t = f % 36, dy = (t % 12) < 6 ? 0 : 1;
      // Steam
      dot("W", 8, 2 + dy); dot("U", 9, 3 + dy); dot("W", 12, 3 - dy); dot("U", 13, 2 + dy);
      // Cinnamon stick
      line("C", 12, 8, 15, 5);
      // Glass cup & handle
      paint([
        "GGGGGGGGG..",
        "GtttttttG..",
        "GTTTTTTTGG.",
        "GWTTTTTTGTG",
        "GWTTTTTTGTG",
        "GWTTTTTTGG.",
        ".GTTTTTTG..",
        ".GTTTTTTG..",
        "..GGGGGG...",
        "...GGGG....",
        "..GGGGGG..."
      ], 5, 8);
      // Star anise floating
      dot("S", 8, 9); dot("S", 9, 9); dot("W", 6, 12);
    
    return canvas;
  };
})();
return spiced_chai_glass_8bit;
}
]);
