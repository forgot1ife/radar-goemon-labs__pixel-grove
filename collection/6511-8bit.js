window.pixelBatch("6511-8bit",[
function(){
const wild_strawberry_runner_8bit = (() => {
  const palette = {"g":"#329947","l":"#82e06e","r":"#e63236","w":"#ffffff","y":"#ffd449"};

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
    // Arching connected vine + chunky trifoliate leaves!
    paint([
      "..ggg..llll..ggg..",
      ".lgggglgggglggggl.",
      "..gggg..gg..gggg.."
    ], 2, 3);
    line(6, 6, 6 + sw, 11, "g");
    line(15, 6, 15 - sw, 11, "g");
    line(11, 6, 11, 9, "g");
    // White 5-petal blossom centered cleanly
    dot(11, 10, "y"); dot(9, 10, "w"); dot(13, 10, "w"); dot(11, 8, "w"); dot(11, 12, "w");
    // Plump dangling red wild strawberries!
    paint([".ggg.","rrrrr","ryryr",".rrr.","..r.."], 4 + sw, 11);
    paint([".ggg.","rrrrr","ryryr",".rrr.","..r.."], 13 - sw, 11);

    return canvas;
  };
})();
return wild_strawberry_runner_8bit;
},
function(){
const wooden_loom_comb_8bit = (() => {
  const palette = {"d":"#522a16","w":"#c78246","h":"#f0be7a","r":"#d43c3c","b":"#477ec4"};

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
    const ty = (t % 12 < 6) ? 0 : 3;
    // Warp threads & woven bottom cloth
    for (let x = 5; x <= 16; x += 2) line(x, 3, x, 19, x % 4 === 1 ? "r" : "b");
    box(4, 15, 14, 4, "r");
    for (let x = 4; x <= 17; x += 2) dot(x, 16, "b");
    // Beating wooden arch comb!
    box(7, 4 + ty, 8, 2, "h");
    box(4, 6 + ty, 14, 3, "w");
    for (let x = 5; x <= 16; x += 2) box(x, 9 + ty, 1, 3, "d");

    return canvas;
  };
})();
return wooden_loom_comb_8bit;
},
function(){
const snow_bunny_lantern_8bit = (() => {
  const palette = {"w":"#ffffff","s":"#b8d0e8","g":"#47a84e","r":"#f04642","o":"#ffad32","y":"#fff2a3"};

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
    const hop = (t % 12 < 6) ? 0 : 1;
    // Tall bright green leaf bunny ears
    box(6, 3 - hop, 3, 6, "g");
    box(13, 3 - hop, 3, 6, "g");
    // Plump glowing snow-bunny body!
    paint([
      "...wwwwwwww...",
      ".wwswyyyywsww.",
      "wwrrwyyyywrrww",
      "wwrrwoooowrrww",
      "wwwooyyyyoooww",
      ".wwooooooooww.",
      "..wsssssssws..",
      "...ssssssss..."
    ], 4, 9 - hop);
    if (hop) { dot(3, 12, "y"); dot(18, 10, "y"); }

    return canvas;
  };
})();
return snow_bunny_lantern_8bit;
},
function(){
const lantern_festival_drummer_8bit = (() => {
  const palette = {"k":"#251728","s":"#f5c2a6","r":"#e33834","b":"#2e66b8","w":"#f5ebd4"};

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
    // Head + red festival headband
    paint(["kkkkk","rrrrr","sksks",".sss."], 8, 3);
    dot(14, 4, "r");
    // Blue happi coat + red sash
    box(7, 7, 8, 7, "b");
    box(10, 7, 2, 7, "r");
    // Waist taiko drum + legs
    box(7, 11, 8, 4, "w");
    line(7, 11, 14, 11, "r");
    box(8, 15, 2, 4, "k"); box(12, 15, 2, 4, "k");
    // Swinging bachi sticks
    line(4, 8 - hl, 8, 11, "w");
    line(17, 8 - hr, 13, 11, "w");

    return canvas;
  };
})();
return lantern_festival_drummer_8bit;
},
function(){
const bookmark_ribbon_save_8bit = (() => {
  const palette = {"w":"#f5f8fc","p":"#b8c7dc","r":"#d63238","y":"#ffdc59"};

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
    const len = t < 16 ? 4 + Math.floor((t / 16) * 8) : 12;
    box(5, 3, 12, 16, "w");
    box(5, 18, 12, 1, "p");
    line(7, 7, 11, 7, "p"); line(7, 11, 10, 11, "p"); line(7, 14, 13, 14, "p");
    // Red ribbon dropping from upper right!
    box(12, 3, 3, len, "r");
    dot(13, 3 + len - 1, "w");
    if (len >= 12) dot(13, 16, "y");

    return canvas;
  };
})();
return bookmark_ribbon_save_8bit;
},
function(){
const basking_marine_iguana_8bit = (() => {
  const palette = {"k":"#38343d","d":"#1f3630","g":"#4f7565","l":"#84ab94","y":"#ffcf4a"};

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
    const up = (t % 24 < 12) ? 0 : 1;
    // Dark rocky slab
    box(3, 15, 16, 4, "k");
    // Iguana tail, body, spiky crest & lifting head
    line(3, 13, 9, 13, "d");
    box(7, 12, 7, 4, "g");
    dot(8, 11, "l"); dot(10, 11, "l"); dot(12, 11, "l");
    box(13, 9 - up, 5, 4, "g");
    dot(16, 10 - up, "y");
    if (up) dot(18, 6, "y");

    return canvas;
  };
})();
return basking_marine_iguana_8bit;
},
function(){
const steamed_custard_bun_8bit = (() => {
  const palette = {"w":"#ffffff","s":"#ccd8e8","y":"#f5be2c","h":"#fff2a3","c":"#dce8f5"};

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
    dot(8, 4 - st, "c"); dot(13, 3 - (1 - st), "w");
    // Plump steamed white bun cracked open with golden custard!
    paint([
      "...wwwwww...",
      ".wwwhyyyhww.",
      "wwsyyyyyyws.",
      "wwsyyyyyyws.",
      "wwwwsyywwww.",
      ".ssssssssss."
    ], 5, 10);
    box(6, 16, 10, 2, "s");

    return canvas;
  };
})();
return steamed_custard_bun_8bit;
},
function(){
const clapping_two_hands_8bit = (() => {
  const palette = {"d":"#c9866d","s":"#f5c2a6","y":"#ffdc4a","w":"#ffffff"};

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
    const gp = (t % 12 < 4) ? 0 : 2;
    // Left cute rounded clapping hand with thumb!
    paint([
      "..ss",
      "..ss",
      "s.ss",
      "ssss",
      "ssss",
      "sssd",
      ".sdd"
    ], 6 - gp, 9);
    // Right mirrored clapping hand!
    paint([
      "ss..",
      "ss..",
      "ss.s",
      "ssss",
      "ssss",
      "dsss",
      "dds."
    ], 12 + gp, 9);
    if (gp === 0) {
      line(11, 3, 11, 6, "y");
      line(6, 5, 8, 7, "y");
      line(16, 5, 14, 7, "y");
      dot(11, 6, "w");
    }
    box(5 - gp, 16, 5, 2, "d");
    box(12 + gp, 16, 5, 2, "d");

    return canvas;
  };
})();
return clapping_two_hands_8bit;
},
function(){
const mercury_free_barometer_8bit = (() => {
  const palette = {"m":"#7c8ba6","w":"#ffffff","d":"#384254","r":"#db3232"};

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
    const a = -2.2 + (0.5 + 0.5 * Math.sin(t / 48 * Math.PI * 2)) * 2.8;
    dot(11, 3, "m");
    disc(11, 12, 7.2, "m");
    disc(11, 12, 5.4, "w");
    dot(11, 7, "d"); dot(6, 12, "d"); dot(16, 12, "d");
    line(11, 12, 11 + Math.cos(a) * 4.5, 12 + Math.sin(a) * 4.5, "r");
    dot(11, 12, "d");

    return canvas;
  };
})();
return mercury_free_barometer_8bit;
},
function(){
const mini_ultrasonic_humidifier_8bit = (() => {
  const palette = {"a":"#6ec4e3","l":"#bceeff","w":"#ffffff","c":"#d8f0fc"};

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
    const mp = (t % 12 < 6) ? 0 : 1;
    // Mist plume!
    dot(11, 4 - mp, "w"); dot(10 + mp, 6, "c"); dot(12 - mp, 8, "w");
    // Chubby aqua bottle base + white collar
    box(8, 9, 6, 3, "w");
    box(6, 12, 10, 7, "a");
    line(7, 13, 7, 17, "l");
    dot(11, 16, "w");

    return canvas;
  };
})();
return mini_ultrasonic_humidifier_8bit;
}
]);
