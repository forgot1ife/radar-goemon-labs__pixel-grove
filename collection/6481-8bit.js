window.pixelBatch("6481-8bit",[
function(){
const brass_glass_cutter_8bit = (() => {
  const palette = {"d":"#7a4d16","b":"#e6b23e","h":"#fff09c","m":"#a2b5cc","w":"#ffffff","a":"#8ad4f5"};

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
    const s = (t % 18 < 9) ? 0 : 1;
    line(5, 18, 16, 18, "a");
    // Diagonal brass handle + knob
    for (let i = 0; i < 11; i++) {
      dot(17 - i - s, 4 + i, "b");
      dot(16 - i - s, 4 + i, "h");
    }
    disc(17 - s, 4, 1.5, "b");
    // Steel wheel tip & spark!
    disc(5 - s, 16, 1.5, "m");
    dot(5 - s, 16, "w");
    if (s) dot(3, 15, "w");

    return canvas;
  };
})();
return brass_glass_cutter_8bit;
},
function(){
const clockwork_moth_doll_8bit = (() => {
  const palette = {"w":"#f5f8fc","d":"#6b4214","b":"#edb742","t":"#3896a3","l":"#8ae8ea","k":"#251728"};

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
    const flap = (t % 8 < 4) ? 0 : 1;
    // Wind-up brass key top
    box(9, 2, 4, 2, "b");
    // Flapping brass wings!
    paint([".bbb.","bltbb",".bbb."], 2, 8 + flap);
    paint([".bbb.","bbtlb",".bbb."], 15, 8 + flap);
    // Porcelain round head & bow
    paint([".t...t.",".wwwww.","wkwwwkw",".wwwww."], 7, 5);
    // Teal clockwork dress + spinning gear dot
    paint([".ttttt.","ttbwbtt","ttttttt",".d...d."], 7, 12);

    return canvas;
  };
})();
return clockwork_moth_doll_8bit;
},
function(){
const woodblock_printmaker_8bit = (() => {
  const palette = {"k":"#251728","s":"#f0b794","w":"#f7f9fc","r":"#d93c34","b":"#2e4a73","d":"#8f552e","l":"#e3ab6a"};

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
    const cv = Math.round(Math.sin(t / 36 * Math.PI * 2));
    // Head + red-white hachimaki
    paint(["kkkkk","wrrrw","sksks",".sss."], 4, 3);
    // Indigo kimono
    box(4, 7, 7, 9, "b");
    dot(7, 8, "w");
    // Wooden printing block
    box(8, 13, 11, 5, "l");
    box(8, 17, 11, 1, "d");
    // Carving gouge & hopping wood chip!
    line(11 + cv, 10, 15 + cv, 13, "d");
    dot(18, 10 - (t % 12 < 6 ? 2 : 0), "w");
    box(3, 15, 16, 3, "d");
    box(4, 13, 14, 3, "l");

    return canvas;
  };
})();
return woodblock_printmaker_8bit;
},
function(){
const filter_slider_bars_8bit = (() => {
  const palette = {"w":"#f5f8fc","p":"#b8c7dc","g":"#6c7a94","b":"#2e7ee0","c":"#8cd0ff"};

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
    box(3, 4, 16, 14, "w");
    box(3, 17, 16, 1, "p");
    const pos = [
      Math.round(7 + 7 * (0.5 + 0.5 * Math.sin(ph))),
      Math.round(7 + 7 * (0.5 + 0.5 * Math.sin(ph + 2.1))),
      Math.round(7 + 7 * (0.5 + 0.5 * Math.sin(ph + 4.2)))
    ];
    for (let i = 0; i < 3; i++) {
      const y = 7 + i * 4;
      box(5, y, 12, 2, "g");
      box(5, y, pos[i] - 5, 2, "b");
      box(pos[i] - 1, y - 1, 3, 4, "c");
      dot(pos[i], y, "w");
    }

    return canvas;
  };
})();
return filter_slider_bars_8bit;
},
function(){
const climbing_sugar_glider_8bit = (() => {
  const palette = {"d":"#323042","g":"#83899e","w":"#f2f5fa","p":"#f2a4ae","k":"#251728"};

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
    const gy = (t % 18 < 9) ? 0 : 1;
    // Gliding fluffy tail left
    line(2, 11 + gy, 6, 14 + gy, "g");
    dot(2, 11 + gy, "d");
    // Outstretched patagium gliding sheet!
    paint([
      "p..ggggg..p",
      ".ggwwwwwgg.",
      ".ggwwwwwgg.",
      ".p..ggg..p."
    ], 6, 10 + gy);
    dot(19, 10 + gy, "p");
    // Cute round face with big black eyes & dark stripe!
    paint([
      "g.gdg.g",
      ".gkwkg.",
      ".wwpww."
    ], 9, 5 + gy);

    return canvas;
  };
})();
return climbing_sugar_glider_8bit;
},
function(){
const sesame_ball_plate_8bit = (() => {
  const palette = {"p":"#c7d4e6","w":"#ffffff","g":"#d98829","h":"#ffd073","s":"#dce8f5"};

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
    dot(7, 4 - st, "s"); dot(11, 3 - (1 - st), "w"); dot(15, 5 - st, "s");
    // 3 stacked golden sesame balls with white seeds
    function b(cx, cy) {
      disc(cx, cy, 2.5, "g");
      dot(cx - 1, cy - 1, "w"); dot(cx + 1, cy, "h"); dot(cx, cy + 1, "w");
    }
    b(7, 13); b(14, 13); b(11, 9);
    // Porcelain saucer plate
    paint([".wwwwwwwwwwwwww.","..pppppppppppp.."], 3, 16);

    return canvas;
  };
})();
return sesame_ball_plate_8bit;
},
function(){
const wiggling_toes_foot_8bit = (() => {
  const palette = {"d":"#c9866d","s":"#f5c2a6","w":"#fff0ea","y":"#ffdc59"};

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
    const w = Math.floor(t / 7) % 5;
    // Plump cute bare foot pad
    paint([
      ".ssssssssss.",
      "ssssssssssss",
      "ssssssssssss",
      "sssssssssssd",
      ".ssssssssdd.",
      "..dddddddd.."
    ], 5, 14);
    // 5 chunky adorable wiggling toes!
    const xs = [4, 8, 11, 14, 17];
    const ws = [3, 2, 2, 2, 2];
    const ys = [9, 8, 9, 10, 11];
    for (let i = 0; i < 5; i++) {
      const dy = (i === w) ? -2 : 0;
      box(xs[i], ys[i] + dy, ws[i], 4, "s");
      dot(xs[i], ys[i] + dy, "w");
      if (i === w) { dot(xs[i], ys[i] - 4, "y"); dot(xs[i] + 1, ys[i] - 3, "y"); }
    }

    return canvas;
  };
})();
return wiggling_toes_foot_8bit;
},
function(){
const ice_pack_wrap_band_8bit = (() => {
  const palette = {"b":"#2c68b8","d":"#194078","a":"#70d4f5","w":"#ffffff"};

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
    const fy = (t % 18 < 9) ? 0 : 1;
    // Stretchy blue strap band
    box(3, 9, 16, 6, "b");
    line(3, 14, 18, 14, "d");
    // Ice-blue center gel pack + snowflake!
    box(7, 7, 8, 10, "a");
    dot(11, 11, "w"); dot(9, 11, "w"); dot(13, 11, "w"); dot(11, 9, "w"); dot(11, 13, "w");
    // Floating frost sparkles
    dot(4, 5 + fy, "a"); dot(17, 6 - fy, "w"); dot(11, 19 - fy, "a");

    return canvas;
  };
})();
return ice_pack_wrap_band_8bit;
},
function(){
const compact_shoe_deodorizer_8bit = (() => {
  const palette = {"w":"#f2f6fc","s":"#9fb0c9","a":"#5ce0ff","c":"#d4f7ff"};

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
    const p = (t % 18 < 9) ? 0 : 2;
    // Pair of sleek chunky white pods with glowing cyan UV wave arcs!
    function pod(x) {
      paint([
        ".aaaa.",
        "swwwws",
        "wwwwww",
        "sswwss",
        "wwwwww",
        "sswwss",
        "wwwwww",
        "swwwws",
        ".ssss."
      ], x, 10);
      line(x + 1, 6 - p, x + 4, 6 - p, "a");
      line(x + 2, 4 - p, x + 3, 4 - p, "c");
    }
    pod(3); pod(13);

    return canvas;
  };
})();
return compact_shoe_deodorizer_8bit;
},
function(){
const wooden_ring_toss_peg_8bit = (() => {
  const palette = {"d":"#59321b","w":"#c78246","h":"#f0be7a","r":"#d93235","b":"#2c78cf"};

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
    const by = t < 18 ? 4 + Math.round((t / 18) * 8) : 12;
    // Wooden peg & base
    box(4, 17, 14, 2, "d");
    box(10, 4, 2, 13, "w");
    box(9, 3, 4, 2, "h");
    // Red tossed ring at bottom
    box(6, 15, 10, 2, "r");
    // Blue falling ring
    box(7, by, 8, 2, "b");
    dot(10, by, t < 18 ? "b" : "w");

    return canvas;
  };
})();
return wooden_ring_toss_peg_8bit;
}
]);
