window.pixelBatch("6471-8bit",[
function(){
const wooden_tone_slit_box_8bit = (() => {
  const palette = {"d":"#522a16","w":"#b5733e","h":"#e8b373","r":"#e63b39","y":"#ffdc59"};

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
    const hl = (t < 6) ? 1 : 0;
    const hr = (t >= 12 && t < 18) ? 1 : 0;
    // Wooden slit drum box top + front
    box(4, 9, 14, 3, "h");
    box(4, 12, 14, 6, "w");
    box(4, 17, 14, 1, "d");
    // Wavy acoustic slit carve
    line(6, 10, 10, 11, "d"); line(10, 11, 15, 10, "d");
    // Left & right red mallets alternating taps!
    line(3, 5 - hl, 7, 8 - hl, "h"); disc(7, 8 - hl, 1, "r");
    line(18, 5 - hr, 14, 8 - hr, "h"); disc(14, 8 - hr, 1, "r");
    if (hl) dot(7, 4, "y");
    if (hr) dot(14, 4, "y");

    return canvas;
  };
})();
return wooden_tone_slit_box_8bit;
},
function(){
const carved_wooden_frog_8bit = (() => {
  const palette = {"d":"#4d2916","w":"#a66334","h":"#de9f61","g":"#4cd160","k":"#251728"};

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
    const sc = Math.floor((t / 36) * 5);
    // Frog body + bulging eye + mouth
    paint([
      "...h.h.h..",
      "..wwwwwdk.",
      ".wwwwwwwh.",
      ".wwwwwwkk.",
      ".wwwwwwww.",
      "..dd..ddd."
    ], 4, 11);
    // Wooden scraper stick moving over ridge!
    line(4 + sc, 6, 8 + sc, 11, "h");
    // Green music notes popping out of mouth
    const ny = 9 - (t % 12 > 5 ? 2 : 0);
    dot(17, ny, "g"); line(18, ny, 18, ny - 3, "g"); dot(19, ny - 3, "g");
    dot(16, 11, "g");

    return canvas;
  };
})();
return carved_wooden_frog_8bit;
},
function(){
const raw_cobalt_ore_8bit = (() => {
  const palette = {"k":"#262838","r":"#4d526e","d":"#1442a8","b":"#388bff","c":"#99ecff","w":"#ffffff"};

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
    const g = (t % 16);
    paint([
      "...c...",
      "..cbb..",
      "..cbb..",
      ".ccbbb.",
      ".cbbbb.",
      ".dbbbd.",
      ".dbbbd.",
      ".ddbdd.",
      ".ddbdd.",
      ".ddbdd."
    ], 8, 4);
    paint(["..c.",".cbb","ccbb","dbbb","ddbd","ddbd"], 4, 8);
    paint([".c..","bbc.","bbcc","ddbd","dddb","dddb"], 13, 7);
    paint([
      "..rrrrrrrrrr..",
      ".rrkrkkrkkrkr.",
      "rrkkkkkkkkkkrr",
      "kkkkkkkkkkkkkk",
      ".kkkkkkkkkkkk.",
      "..kkkkkkkkkk.."
    ], 4, 13);
    dot(11, 3, "c");
    paint([".cb.","dbbd"], 9, 13);
    if (g < 6) dot(11, 4, "w");
    else if (g < 12) dot(14, 7, "w");
    else dot(6, 8, "w");

    return canvas;
  };
})();
return raw_cobalt_ore_8bit;
},
function(){
const woven_bread_basket_8bit = (() => {
  const palette = {"d":"#6b3f1e","w":"#b5783d","h":"#e8b473","r":"#d93c3e","c":"#ffffff"};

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
    // Woven wicker basket bowl
    for (let y = 11; y <= 17; y++) {
      const m = (y - 11) >> 1;
      for (let x = 4 + m; x <= 17 - m; x++) {
        dot(x, y, ((x + y) % 2 === 0) ? "w" : "d");
      }
    }
    box(3, 10, 16, 1, "h");
    // Checkered red-white napkin draped over rim!
    for (let y = 7; y <= 10; y++) {
      for (let x = 5; x <= 16; x++) dot(x, y, ((x + y) % 2 === 0) ? "r" : "c");
    }
    for (let y = 11; y <= 14; y++) {
      for (let x = 7 + sw; x <= 14 + sw - (y - 11); x++) dot(x, y, ((x + y) % 2 === 0) ? "r" : "c");
    }

    return canvas;
  };
})();
return woven_bread_basket_8bit;
},
function(){
const starlight_heal_drop_8bit = (() => {
  const palette = {"y":"#ffcf4a","g":"#fff5b8","a":"#47d4ff","c":"#c9fbff","w":"#ffffff"};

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
    const p = (t < 16) ? (t / 16) : 0;
    const cy = Math.round(5 + p * 8);
    // Radiant aqua shaft & ground ripple pool
    line(11, 5, 11, 16, "c");
    paint(["..aaaaaa..",".acwwwwca.","..aaaaaa.."], 6, 15);
    // Falling gold-aqua droplet!
    paint(["..w..",".gyg.","yyaya",".aaa."], 9, cy);
    // Twinkling stars floating around!
    dot(4, 11 - (t % 8 > 4 ? 1 : 0), "y");
    dot(18, 9 - (t % 8 < 4 ? 1 : 0), "c");
    dot(11, 2, "w");
    dot(11, 18, "a");

    return canvas;
  };
})();
return starlight_heal_drop_8bit;
},
function(){
const desert_sand_yacht_8bit = (() => {
  const palette = {"r":"#d43638","h":"#ff8c7a","w":"#fff5dc","k":"#2a2f42","m":"#8c9bb3","s":"#e8c487"};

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
    const pu = (t % 18 < 9) ? 0 : 1;
    // Red triangular sail billowing left!
    for (let y = 3; y <= 13; y++) {
      const w = Math.floor((y - 2) * 0.8);
      for (let x = 12 - w - pu; x <= 12; x++) {
        dot(x, y, y === 10 ? "w" : x > 10 ? "h" : "r");
      }
    }
    line(12, 3, 12, 15, "m");
    // Chassis + 3 wheels + dust puff
    box(5, 14, 12, 2, "m");
    disc(6, 17, 1.5, "k"); disc(16, 17, 1.5, "k");
    dot(3 - (pu), 17, "s"); dot(4, 16 - pu, "s");

    return canvas;
  };
})();
return desert_sand_yacht_8bit;
},
function(){
const combo_flame_counter_8bit = (() => {
  const palette = {"r":"#d93b26","o":"#ff7f24","y":"#ffdc40","w":"#fff9cc","k":"#281c38","m":"#8776a3"};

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
    const f = (t % 12 < 6) ? 1 : 0;
    // Dancing flame aura crown
    paint([
      "...o...y...o...",
      "..ooo.yyy.ooo..",
      ".rroyyyyyyorrr.",
      ".rrokkkkkkkorr.",
      "rrokmmmmmkmkorr",
      "rrokmkyyykmkorr",
      "rrokmkywykmkorr",
      "rrokmkyyykmkorr",
      ".rrokmmmmmmkor.",
      ".rrrokkkkkkorr.",
      "..rrrrrroorrr..",
      "...rrrrrrrrr..."
    ], 4, 5 - f);
    if (f) { dot(11, 2, "y"); dot(5, 4, "o"); dot(17, 4, "o"); }
    dot(11, 18, "r");

    return canvas;
  };
})();
return combo_flame_counter_8bit;
},
function(){
const stone_well_pavilion_8bit = (() => {
  const palette = {"b":"#325d94","l":"#70a8e6","w":"#804b27","h":"#c78549","s":"#8c93a8","d":"#474a59","a":"#3fa8e0"};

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
    const by = 10 + Math.round(Math.sin(t / 48 * Math.PI * 2));
    // Curved blue tiled roof
    paint([
      "....bbbbbbbb....",
      "..bllblbllblbb..",
      ".bbbbbbbbbbbbbb.",
      "bbbbbbbbbbbbbbbb"
    ], 3, 3);
    // Pillars & bobbing bucket
    box(4, 7, 2, 7, "w"); box(16, 7, 2, 7, "w");
    line(11, 7, 11, by, "h"); box(10, by, 3, 2, "w");
    // Stone well wall + shimmering water
    box(5, 13, 12, 6, "s");
    box(7, 13, 8, 2, "a");
    line(5, 16, 16, 16, "d");
    box(5, 18, 12, 1, "d");
    dot(10, 13, t % 16 < 8 ? "l" : "a");

    return canvas;
  };
})();
return stone_well_pavilion_8bit;
},
function(){
const runic_sling_pouch_8bit = (() => {
  const palette = {"d":"#593018","l":"#b56c3d","a":"#54c7ff","w":"#e8faff"};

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
    const sw = Math.round(Math.sin(t / 36 * Math.PI * 2) * 2);
    // Top loop & taut V-cords
    box(9, 2, 4, 2, "d");
    line(10, 4, 7 + sw, 14, "l");
    line(12, 4, 15 + sw, 14, "l");
    // Glowing blue magic stone in pouch
    disc(11 + sw, 13, 2.2, "a");
    dot(10 + sw, 12, "w");
    // Curved leather pouch with rune dot
    paint([".lllllll.","ldllalldl",".ddddddd."], 7 + sw, 15);

    return canvas;
  };
})();
return runic_sling_pouch_8bit;
},
function(){
const floating_water_hyacinth_8bit = (() => {
  const palette = {"g":"#388f41","l":"#87e06c","p":"#914dc7","v":"#e2baff","y":"#ffda4f","a":"#4bbbe0"};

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
    const bob = (t % 24 < 12) ? 0 : 1;
    // Water ripples base
    box(4, 18, 14, 1, "a");
    // Purple flower spike!
    paint(["..pv..",".ppvp.","pvyvpp",".ppvp."], 8, 3 + bob);
    // Swollen green floating leaves & petioles
    paint([
      ".ll..gg..ll.",
      "lgglgggglggl",
      ".gggggggggg.",
      "..gg.gg.gg.."
    ], 5, 10 + bob);
    // Root hints
    dot(8, 15 + bob, "g"); dot(13, 15 + bob, "g");

    return canvas;
  };
})();
return floating_water_hyacinth_8bit;
}
]);
