window.pixelBatch("6491-8bit",[
function(){
const brass_paper_weight_bird_8bit = (() => {
  const palette = {"d":"#6b4214","b":"#e6b23e","h":"#fff09c","w":"#ffffff"};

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
    const rows = [
      ".........bbbb...",
      "........bbbbbbh.",
      ".......bbbbdbbh.",
      "b......bbbbbb...",
      "bb...bbbbbbbbb..",
      "bbbbbbbbbbbbbb..",
      ".bbbbbhhhbbbb...",
      "..bbbbbbbbbb....",
      "...dddddddd....."
    ];
    paint(rows, 3, 7);
    line(6, 16, 14, 16, "d");
    box(6, 17, 9, 1, "d");
    dot(18, 9, "h");
    for (let y = 7; y <= 15; y++) {
      if (sh >= 4 && sh <= 18 && rows[y - 7][sh - 3] && rows[y - 7][sh - 3] !== ".") dot(sh, y, "w");
    }

    return canvas;
  };
})();
return brass_paper_weight_bird_8bit;
},
function(){
const curved_wood_bookrack_8bit = (() => {
  const palette = {"d":"#8c6239","w":"#ebd0a0","r":"#d93c3e","g":"#3fa663","b":"#3b82d6","y":"#eba62a"};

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
    // Chunky colorful books peeking up inside rack!
    box(4 + sw, 5, 3, 10, "r");
    box(7, 4, 3, 11, "g");
    box(11, 6, 3, 9, "b");
    box(14, 4, 3, 11, "y");
    // Wavy curved birch rail spanning base cleanly
    paint([
      ".ww........ww...",
      "wwww......wwww..",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "dddddddddddddddd"
    ], 3, 14);

    return canvas;
  };
})();
return curved_wood_bookrack_8bit;
},
function(){
const convection_spiral_paper_8bit = (() => {
  const palette = {"r":"#d63238","h":"#ff9b8e","w":"#f0ead8","y":"#ffcf4a","o":"#f05a1e","d":"#5c351c"};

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
    const ph = t / 36 * Math.PI * 2;
    // Spinning red paper spiral coils
    for (let k = 0; k < 10; k++) {
      const y = 3 + k;
      const x = Math.round(11 + Math.sin(k * 0.9 - ph * 2) * (1.2 + k * 0.4));
      box(x - 1, y, 3, 1, k % 2 ? "r" : "h");
    }
    // Candle & dancing flame
    dot(11, 13, "y"); dot(11, 14, "o");
    box(10, 15, 2, 3, "w");
    box(7, 18, 8, 2, "d");

    return canvas;
  };
})();
return convection_spiral_paper_8bit;
},
function(){
const pocket_shortwave_radio_8bit = (() => {
  const palette = {"k":"#293040","m":"#7c8ba6","w":"#f5f0dc","r":"#eb463e","a":"#5ce0ff","g":"#52d16b"};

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
    const n = Math.round(Math.sin(t / 36 * Math.PI * 2) * 3);
    // Antenna + radio wave arcs
    line(15, 4, 15, 9, "m");
    dot(15, 4, "w");
    dot(12, 3 + (t % 12 < 6 ? 0 : 1), "a");
    dot(18, 3 + (t % 12 < 6 ? 0 : 1), "a");
    // Radio case + tuning bar + speaker dots
    box(4, 9, 14, 10, "m");
    box(4, 18, 14, 1, "k");
    box(6, 11, 8, 3, "w");
    box(10 + n, 11, 1, 3, "r");
    dot(16, 12, "g"); dot(16, 15, "k");
    dot(6, 16, "k"); dot(8, 16, "k"); dot(10, 16, "k");

    return canvas;
  };
})();
return pocket_shortwave_radio_8bit;
},
function(){
const street_book_exchange_8bit = (() => {
  const palette = {"d":"#164a8a","b":"#3278cc","l":"#85c7ff","w":"#8c522c","y":"#ffe67d","r":"#e64a3e","g":"#54bd6b"};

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
    const op = (t >= 14 && t < 34);
    // Pitched blue overhang roof
    paint([
      "....llllll....",
      "..bbbbbbbbbb..",
      ".dddddddddddd."
    ], 4, 3);
    // Cabinet + books inside
    box(5, 6, 12, 9, "b");
    box(7, 8, 8, 5, op ? "y" : "l");
    dot(8, 11, "r"); dot(10, 10, "g"); dot(12, 11, "b"); dot(14, 10, "r");
    // Mounting post
    box(10, 15, 2, 5, "w");

    return canvas;
  };
})();
return street_book_exchange_8bit;
},
function(){
const golden_rice_terrace_8bit = (() => {
  const palette = {"p":"#5c285e","o":"#f58d38","y":"#ffd449","g":"#cc881e","d":"#5c3b1d","w":"#fff5b8"};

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
    const wv = Math.floor(t / 12) % 2;
    for (let y = 3; y <= 19; y++) {
      for (let x = 3; x <= 19; x++) {
        if (Math.hypot(x - 11, y - 11) > 8.2) continue;
        if (y < 7) dot(x, y, "p");
        else if (y < 10) dot(x, y, Math.hypot(x - 11, y - 9) < 3 ? "w" : "o");
        else if (y % 3 === 0) dot(x, y, "d");
        else dot(x, y, ((x + wv) % 3 === 0) ? "y" : "g");
      }
    }

    return canvas;
  };
})();
return golden_rice_terrace_8bit;
},
function(){
const coral_tidepool_shelf_8bit = (() => {
  const palette = {"k":"#45404a","s":"#8c838b","a":"#2ea8d4","w":"#c9f7ff","r":"#f0545a","o":"#ff9238"};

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
    const bp = (t % 12 < 6) ? 0 : 1;
    // Branching corals left & right
    paint([".r.r","rrrr",".rr."], 3, 7);
    paint(["o.o.","oooo",".oo."], 14, 6);
    // Rocky shelf & blue tidepool basin
    paint([
      "..ssaaaaaaaaass..",
      ".ssaaawaawaaaass.",
      "ssaaaaaaaaaaaaass",
      ".sskssssssssskss.",
      "..kkkkkkkkkkkkk.."
    ], 3, 12);
    dot(10, 13 - bp, "w");

    return canvas;
  };
})();
return coral_tidepool_shelf_8bit;
},
function(){
const lace_collar_blouse_8bit = (() => {
  const palette = {"w":"#ffffff","s":"#d4dfed","d":"#8fa2bd","b":"#7ea8db"};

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
    // Puff sleeves + white blouse body + scalloped collar!
    paint([
      "....dddddddd....",
      "..wwwwwwwwwwww..",
      ".wwsswwbbwwssww.",
      "wws.wwwddwww.sww",
      "ww..wwwwwwww..ww",
      "....wwwddwww....",
      "....wwwwwwww....",
      "....wwwddwww....",
      "....wwwwwwww....",
      "....dddddddd...."
    ], 3 + sw, 6);

    return canvas;
  };
})();
return lace_collar_blouse_8bit;
},
function(){
const hibiscus_rosehip_cup_8bit = (() => {
  const palette = {"g":"#b5d6eb","w":"#ffffff","r":"#d92642","h":"#ff8c9e","d":"#6e0f27","s":"#f5dce3"};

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
    const st = (t % 16 < 8) ? 0 : 1;
    dot(9, 4 - st, "s"); dot(13, 3 - (1 - st), "w");
    // Cup handle right
    paint(["gg",".g",".g","gg"], 15, 9);
    // Clear glass cup filled with ruby rosehip tea
    paint([
      ".ggggggggg.",
      ".ghhhhhhhg.",
      ".wrrrrrrrg.",
      ".wrrrrrrrg.",
      ".wrrdddrrg.",
      "..gdddddg.."
    ], 5, 8);
    // Glass saucer
    box(4, 15, 13, 3, "g");
    line(5, 17, 15, 17, "w");
    dot(11, 2, "s");

    return canvas;
  };
})();
return hibiscus_rosehip_cup_8bit;
},
function(){
const magnetic_maze_pen_8bit = (() => {
  const palette = {"d":"#59321b","w":"#cf8f52","h":"#f5c782","m":"#d8e4f5","r":"#db3434"};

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
    const mx = Math.round(11 + Math.sin(ph) * 4);
    const my = Math.round(12 + Math.sin(ph * 2) * 2);
    // Round wooden maze board
    disc(11, 12, 7.2, "w");
    disc(11, 12, 5.2, "d");
    disc(11, 12, 2.2, "h");
    // Magnetic silver ball + red stylus pen!
    disc(mx, my, 1.2, "m");
    line(mx, my - 1, mx + 5, my - 6, "r");

    return canvas;
  };
})();
return magnetic_maze_pen_8bit;
}
]);
