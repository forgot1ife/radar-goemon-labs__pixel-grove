window.pixelBatch("6461-8bit",[
function(){
const wooden_spice_cabinet_8bit = (() => {
  const palette = {"d":"#59321b","w":"#a86936","h":"#e3ab6a","g":"#cbe6f5","r":"#df4234","y":"#f0b526","e":"#3fa64c","c":"#c9945a"};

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
    const hop = (t < 10) ? Math.round(Math.sin(t / 10 * Math.PI)) : 0;
    // Two-tier wooden spice cabinet frame
    box(3, 3, 16, 16, "w");
    box(4, 4, 14, 6, "d");
    box(4, 11, 14, 7, "d");
    line(3, 3, 18, 3, "h");
    line(3, 10, 18, 10, "h");
    line(3, 18, 18, 18, "h");
    function jar(x, y, col) {
      dot(x + 1, y, "c");
      box(x, y + 1, 3, 4, "g");
      box(x, y + 2, 3, 3, col);
    }
    jar(5, 5, "r"); jar(9, 5 - hop, "y"); jar(13, 5, "e");
    jar(5, 13, "e"); jar(9, 13, "r"); jar(13, 13, "y");
    if (hop) dot(10, 3, "g");

    return canvas;
  };
})();
return wooden_spice_cabinet_8bit;
},
function(){
const prismatic_light_box_8bit = (() => {
  const palette = {"k":"#2a2f45","m":"#5c6682","w":"#ffffff","p":"#8ad4f5","r":"#ff4a4a","o":"#ff9c32","y":"#ffe63b","g":"#47d466","b":"#3896ff"};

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
    // Black optical box left
    box(2, 8, 5, 7, "k");
    box(2, 8, 5, 1, "m");
    box(6, 11, 1, 2, "w");
    // Incoming white beam
    line(7, 11, 10, 11, "w");
    // Triangular glass prism
    paint(["...w...","..pwp..",".ppppp.",".ppppp.","ppppppp"], 8, 9);
    // 5-color rainbow fan exiting right!
    line(13, 10, 19, 6 + sw, "r");
    line(14, 11, 20, 9 + sw, "o");
    line(14, 12, 20, 12, "y");
    line(14, 13, 20, 15 - sw, "g");
    line(13, 13, 19, 18 - sw, "b");

    return canvas;
  };
})();
return prismatic_light_box_8bit;
},
function(){
const retro_step_pedometer_8bit = (() => {
  const palette = {"k":"#293040","y":"#f5c22e","h":"#fff09c","l":"#b8cca6","r":"#e6443d"};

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
    const hop = (t % 18 < 9) ? 0 : 1;
    const tick = (t % 12 < 6) ? -1 : 1;
    box(7, 2 + hop, 8, 3, "k");
    // Sunny yellow rounded case
    paint([
      ".hhhhhhhhhh.",
      "hyyyyyyyyyyk",
      "hykkkkkkkkkk",
      "hyklllllllyk",
      "hyklklllklyk",
      "hyklllllllyk",
      "hyyyyyyyyyyk",
      "hyyykkkkkkyk",
      "hyyykllllkyk",
      "hyyyyyyyyyyk",
      ".kkkkkkkkkk."
    ], 5, 5 + hop);
    // Side red button
    box(17, 8 + hop, 2, 3, "r");
    box(4, 10 + hop, 1, 2, "k");
    // Moving red pendulum indicator!
    dot(10 + tick * 2, 13 + hop, "r");
    dot(10 + tick, 14 + hop, "r");
    box(7, 16 + hop, 8, 1, "y");

    return canvas;
  };
})();
return retro_step_pedometer_8bit;
},
function(){
const park_bicycle_pump_8bit = (() => {
  const palette = {"k":"#292c3b","m":"#8c9bb3","r":"#d93232","h":"#ff8c7a","w":"#eef9ff","c":"#8ce0ff","y":"#ffd25e"};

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
    const dn = Math.round((0.5 + 0.5 * Math.sin(t / 36 * Math.PI * 2)) * 4);
    // Base flange bolted to ground
    box(4, 18, 9, 2, "m");
    // Red pump cylinder + dial
    box(6, 9, 5, 9, "r");
    line(6, 9, 6, 17, "h");
    box(7, 11, 3, 3, "w");
    dot(8, 12, "r");
    // Plunging T-handle
    box(8, 3 + dn, 1, 6 - dn, "m");
    box(5, 2 + dn, 7, 2, "k");
    // Black hose & brass nozzle
    line(11, 16, 16, 18, "k");
    line(16, 18, 17, 12, "k");
    box(16, 10, 2, 2, "y");
    // White air puff
    dot(17, 7 - (dn % 3), "w");
    dot(16, 5 - (dn % 2), "c");

    return canvas;
  };
})();
return park_bicycle_pump_8bit;
},
function(){
const snowy_village_bridge_8bit = (() => {
  const palette = {"n":"#1a284d","b":"#2c5080","s":"#7b8ca6","w":"#f2f8ff","o":"#ffad32","y":"#ffe680","h":"#7d5b44"};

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
    const fl = (t % 12 < 6) ? "y" : "o";
    // Circular snow-night vignette
    for (let y = 3; y <= 19; y++) {
      for (let x = 3; x <= 19; x++) {
        if (Math.hypot(x - 11, y - 11) <= 8.2) {
          dot(x, y, y > 14 ? "b" : "n");
        }
      }
    }
    // Moon & glowing village cottages
    dot(15, 6, "w");
    box(6, 10, 4, 3, "h"); box(5, 9, 6, 1, "w"); dot(7, 11, fl);
    box(12, 9, 4, 4, "h"); box(11, 8, 6, 1, "w"); dot(13, 11, fl);
    // Arched stone bridge
    paint(["...wwwwww...",".wwssssssww.","wsss....sssw"], 5, 13);
    // Falling snow dots
    dot(6 + (t % 3), 5 + (t % 5), "w");
    dot(13 - (t % 2), 6 + ((t + 2) % 4), "w");

    return canvas;
  };
})();
return snowy_village_bridge_8bit;
},
function(){
const wind_geyser_vent_8bit = (() => {
  const palette = {"k":"#3d3942","r":"#7a727a","m":"#549940","w":"#ffffff","c":"#a6e0ff","g":"#7de05e"};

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
    const up = Math.floor(t / 4) % 4;
    // Swirling updraft gusts!
    for (let y = 3; y <= 13; y++) {
      const x = Math.round(11 + Math.sin(y * 0.7 - up * 1.4) * (2 + (13 - y) * 0.35));
      dot(x, y, y % 2 ? "w" : "c");
      dot(x + 1, y, "c");
    }
    // Tumbling tiny green leaves
    dot(8 + up, 9 - up, "g");
    dot(14 - up, 6 + up, "g");
    // Mossy stone vent crater base
    paint([
      "..mmrrrmm..",
      ".rkkkkkkkr.",
      "mrkkwwwkkrm",
      ".rrrrrrrrr.",
      "..rrrrrrr.."
    ], 5, 14);

    return canvas;
  };
})();
return wind_geyser_vent_8bit;
},
function(){
const embroidered_folk_apron_8bit = (() => {
  const palette = {"w":"#f5f8fc","s":"#b8c7dc","r":"#d6323a","b":"#2e66b8","y":"#f0ba3c"};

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
    const sw = (t % 24 < 12) ? 0 : 1;
    // Waist ties left & right
    line(4, 5, 2, 10 + sw, "r");
    line(17, 5, 19, 10 - sw, "r");
    // White apron silhouette
    paint([
      "..wwwwwwwwww..",
      "..rsbwsbwbsr..",
      ".wwwwwwwwwwww.",
      ".wwwwbwwbwwww.",
      ".wwwwrwwrwwww.",
      "wwwwwwwwwwwwww",
      "wwwwwwwwwwwwww",
      "wwbwbwbwbwbwbw",
      "wrrwbbwrrwbbww",
      "wwywwwwywwwwyw",
      "wwwwwwwwwwwwww",
      "rrrrrrrrrrrrrr"
    ], 4, 4);

    return canvas;
  };
})();
return embroidered_folk_apron_8bit;
},
function(){
const sparkling_elderflower_8bit = (() => {
  const palette = {"g":"#9ec6e0","w":"#ffffff","y":"#ffdc52","c":"#d49c24","m":"#4ca64a"};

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
    const up = Math.floor(t / 6) % 4;
    // Footed glass base & stem
    box(7, 19, 8, 1, "g");
    box(10, 15, 2, 4, "g");
    // Goblet bowl filled with golden soda
    box(6, 5, 10, 10, "g");
    box(7, 7, 8, 7, "y");
    box(7, 7, 8, 1, "w");
    line(7, 5, 7, 13, "w");
    // Tiny white elderflower petals floating near top + green herb leaf
    dot(8, 7, "w"); dot(13, 7, "w"); dot(15, 5, "m");
    // Rising silvery fizz bubbles!
    dot(9, 13 - up * 2, "w");
    dot(12, 12 - ((up + 2) % 4) * 2, "w");
    dot(11, 4 - (up % 2), "w");

    return canvas;
  };
})();
return sparkling_elderflower_8bit;
},
function(){
const wooden_rolling_duck_8bit = (() => {
  const palette = {"y":"#ffd449","o":"#f59d1e","r":"#d63030","w":"#b5743b","d":"#5e361c","k":"#251728"};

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
    const step = (t % 12 < 6) ? 0 : 1;
    // Push handle stick diagonal left
    line(3, 3, 9, 12, "w");
    disc(3, 3, 1, "r");
    // Duck head & orange bill right
    paint([
      "...yyy...",
      "..yykyy..",
      "..yyyyorr",
      "..yyyyoo."
    ], 10, 6);
    // Plump yellow body & wing
    paint([
      "y..yyyy.",
      "yyyyyoy.",
      ".yyooyy.",
      "..yyyy.."
    ], 6, 10);
    // Round wooden wheel & alternating red rubber paddle feet!
    disc(10, 16, 2, "w"); dot(10, 16, "d");
    box(6 + step * 3, 18, 3, 2, "r");
    box(13 - step * 3, 18, 3, 2, "r");

    return canvas;
  };
})();
return wooden_rolling_duck_8bit;
},
function(){
const curling_house_target_8bit = (() => {
  const palette = {"b":"#2675cc","w":"#f2f8ff","r":"#d93232","g":"#788296","k":"#2a2f3d"};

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
    const sl = t < 20 ? Math.round((t / 20) * 6) : 6;
    // Concentric blue-white-red-white ice target!
    for (let y = 7; y <= 19; y++) {
      for (let x = 4; x <= 18; x++) {
        const d = Math.hypot((x - 11) / 7, (y - 13) / 5.5);
        if (d <= 1.0) dot(x, y, d > 0.72 ? "b" : d > 0.48 ? "w" : d > 0.24 ? "r" : "w");
      }
    }
    // Sliding gray granite curling stone with red handle!
    const sx = 5 + sl, sy = 7 + Math.round(sl * 0.6);
    box(sx - 2, sy, 5, 3, "g");
    box(sx - 2, sy + 2, 5, 1, "k");
    box(sx - 1, sy - 2, 3, 2, "r");
    dot(sx, sy - 1, "w");

    return canvas;
  };
})();
return curling_house_target_8bit;
}
]);
