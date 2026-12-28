window.pixelBatch("6451-8bit",[
function(){
const teapot_steam_cat_8bit = (() => {
  const palette = {"d":"#7a241a","r":"#d85630","h":"#f78c5e","g":"#f4be55","s":"#b8cde0","w":"#f5faff","p":"#f59ca8","k":"#251728"};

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
    const pop = Math.round((0.5 + 0.5 * Math.sin(t / 48 * Math.PI * 2)) * 2);
    const ear = (t % 16 < 3) ? 1 : 0;
    const blink = (t === 22 || t === 23);
    // Lid popped above
    paint(["...h..","..rrh.",".rrrrr"], 7, 3 - Math.min(2, pop));
    // Steam cat head peeking out
    const cy = 6 - Math.min(1, pop);
    dot(8, cy - ear, "w"); dot(13, cy - ear, "w");
    dot(8, cy + 1 - ear, "p"); dot(13, cy + 1 - ear, "p");
    paint([".wwwww.","wwwwwww",".wwwww."], 7, cy + 1);
    if (blink) { dot(9, cy + 2, "k"); dot(12, cy + 2, "k"); }
    else { dot(9, cy + 2, "k"); dot(12, cy + 2, "k"); }
    dot(10, cy + 3, "p"); dot(11, cy + 3, "p");
    // Tiny handle left & spout right
    paint([".rr.","r..r","r..",".rr."], 2, 11);
    paint(["..rr",".rr.","rr.."], 16, 10);
    // Teapot round clay body
    paint([
      "...dddddd...",
      ".rrhhhhhrrr.",
      "rrhwwrrrrrrd",
      "rrrrrrrrrrrd",
      "rggggggggggd",
      ".rrrrrrrrdd.",
      "..dddddddd.."
    ], 5, 11);
    if (pop === 2) dot(4, 6, "s");
    else dot(18, 7, "w");

    return canvas;
  };
})();
return teapot_steam_cat_8bit;
},
function(){
const harbor_net_mender_8bit = (() => {
  const palette = {"k":"#251728","s":"#f0b794","r":"#c73832","b":"#24528b","c":"#4a8ad4","n":"#246648","g":"#52b378","w":"#b5743e","d":"#5c361e"};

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
    const sew = Math.round(Math.sin(t / 36 * Math.PI * 2) * 2);
    const bob = (t % 18 < 9) ? 0 : 1;
    // Beanie + head
    paint(["..rrrr","..rrrr",".ssks.",".ssss."], 3, 2 + bob);
    // Blue work jacket
    paint(["..ccc.",".bccc.",".bbcb.",".bbbb."], 3, 6 + bob);
    // Stool base
    box(3, 14, 6, 5, "d");
    box(4, 15, 4, 2, "w");
    // Legs/boots
    box(4, 12, 4, 3, "k");
    // Fishing net draped across lap right
    for (let y = 11; y <= 18; y++) {
      for (let x = 9; x <= 19; x++) {
        if ((x + y) % 2 === 0) dot(x, y, y < 14 ? "g" : "n");
        else if (y === 11 || y === 18) dot(x, y, "n");
      }
    }
    dot(11, 18, "w"); dot(15, 18, "w"); dot(18, 18, "w");
    // Wooden net needle moving smoothly!
    line(11 + sew, 10, 15 + sew, 8, "w");
    dot(11 + sew, 10, "s");

    return canvas;
  };
})();
return harbor_net_mender_8bit;
},
function(){
const pin_note_toggle_8bit = (() => {
  const palette = {"d":"#7a1520","r":"#e63b39","h":"#ff9b8e","s":"#7d92b3","w":"#f5f8fc","p":"#c2cee0","a":"#2fbef0","c":"#aef2ff"};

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
    const down = (t >= 10 && t < 24) ? 1 : 0;
    const ring = (t >= 10 && t < 22);
    const dy = down ? 3 : 0;
    // Note base card bottom
    paint([
      ".wwwwwwwwww.",
      "wwppppwwwwww",
      "wwwwwwwwwwww",
      "wwppppppwwww",
      ".pppppppppp."
    ], 5, 14);
    if (ring) {
      const r = t - 10;
      dot(11 - Math.min(6, r), 15, "a");
      dot(11 + Math.min(6, r), 15, "a");
      dot(11 - Math.min(4, Math.floor(r * 0.7)), 14, "c");
      dot(11 + Math.min(4, Math.floor(r * 0.7)), 14, "c");
    }
    // Metal pin needle
    box(10, 10 + dy, 2, 4, "s");
    // Red chunky pushpin head!
    paint([
      "..hhhrr..",
      ".hrrrrrr.",
      ".rrrrrrd.",
      "..rrrrd..",
      "...rrr...",
      "..rrrrd..",
      ".rrrrrrd."
    ], 7, 2 + dy);

    return canvas;
  };
})();
return pin_note_toggle_8bit;
},
function(){
const curious_meerkat_pup_8bit = (() => {
  const palette = {"k":"#251728","d":"#5c3b28","f":"#b88254","l":"#e3b982","w":"#f8ebd2","g":"#96704b"};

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
    const look = t < 16 ? -1 : t < 24 ? 0 : t < 40 ? 1 : 0;
    const paw = (t % 16 < 8) ? 0 : 1;
    // Sand mound base
    box(5, 19, 12, 2, "g");
    // Tail right
    paint(["f","f","d","d"], 14, 15);
    dot(15, 18, "d");
    // Standing torso & belly
    paint([
      "..fff..",
      ".fwwwf.",
      ".fwwwf.",
      ".fwwwf.",
      ".dwwwf.",
      ".fwwwf.",
      ".fwwwf.",
      ".ff.ff.",
      ".dd.dd."
    ], 7, 10);
    // Tiny bobbing front paws
    dot(8, 12 + paw, "d"); dot(12, 13 - paw, "d");
    // Head turning left/right
    const hx = 7 + look;
    paint([
      "d.fff.d",
      ".fwwwf.",
      ".kdkdk.",
      ".wwkww.",
      "..www.."
    ], hx, 5);
    if (look !== 0 && t % 12 < 4) dot(hx + (look > 0 ? 7 : -1), 4, "l");

    return canvas;
  };
})();
return curious_meerkat_pup_8bit;
},
function(){
const warm_melon_pan_butter_8bit = (() => {
  const palette = {"d":"#7c3d18","c":"#d47d2a","h":"#f7c462","b":"#f2d699","y":"#ffdc3b","w":"#fff7cc","s":"#dce8f5"};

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
    const st = (t % 16) < 8 ? 0 : 1;
    // Steam wisps above
    dot(7, 4 - st, "s"); dot(12, 3 - (1 - st), "w"); dot(16, 5 - st, "s");
    // Crispy crosshatch cookie dome!
    paint([
      "....hhhhhh....",
      "..hhcdchdchh..",
      ".hchhchhchhch.",
      ".dchdchdchdch.",
      ".hchhchhchhch.",
      ".cccccccccccc."
    ], 4, 6);
    // Thick melting golden butter slice peeking right!
    paint([
      "..yyyyyyyyyy..",
      ".bywwwwyyyyyd.",
      "..byyybyybyb..",
      "...bbbbbbbb..."
    ], 4, 12);
    // Slowly dripping butter pixel
    dot(11, 15 + (t % 24 < 12 ? 0 : 1), "y");
    dot(15, 16, "y");
    // Bottom bread base
    paint([".bbbbbbbbbb.","..dddddddd.."], 5, 16);

    return canvas;
  };
})();
return warm_melon_pan_butter_8bit;
},
function(){
const smiling_dimple_cheek_8bit = (() => {
  const palette = {"k":"#251728","h":"#6b3c2c","s":"#f5c2a6","l":"#ffe6d4","p":"#f594a2","m":"#8f3438","y":"#ffdc59"};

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
    const puff = Math.round((0.5 + 0.5 * Math.sin(t / 36 * Math.PI * 2)));
    // Soft round face & warm brown hair bangs
    paint([
      "...hhhhhhhh...",
      "..hhhhhhhhhh..",
      ".hhhllhhllhhh.",
      ".hhsssssssshh.",
      ".hsslsllslssh.",
      ".hssssssssssh.",
      ".hsppssssppsh.",
      ".hssssssssssh.",
      "..sssmmmmsss..",
      "...ssssssss...",
      "....ssssss...."
    ], 4, 5);
    // Happy curved eyes & cute dimple dot!
    dot(7, 10 - puff, "k"); dot(8, 9 - puff, "k"); dot(9, 10 - puff, "k");
    dot(13, 10 - puff, "k"); dot(14, 9 - puff, "k"); dot(15, 10 - puff, "k");
    dot(15, 13 - puff, "m"); // adorable dimple!
    if (puff) { dot(3, 14, "y"); dot(18, 7, "y"); }

    return canvas;
  };
})();
return smiling_dimple_cheek_8bit;
},
function(){
const wooden_pill_counting_tray_8bit = (() => {
  const palette = {"d":"#144270","b":"#2675b8","c":"#6bc2f5","w":"#ffffff","p":"#cedcf0"};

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
    const roll = Math.floor((t / 48) * 4);
    paint([
      "........ccc.....",
      ".......cdcdc....",
      "......cbbbbbc...",
      ".....cbbbbbbbc..",
      "....cbbbbbbbbbc.",
      "...cbbbbbbbbbbbc",
      "..cbbbbbbbbbbbbc",
      ".cbbbbbbbbbbbbbc",
      ".dbbbbbbbbbbbbbd",
      ".dddddddddddddd.",
      "..dddddddddddd.."
    ], 2, 7);
    dot(11, 5, "b"); dot(12, 5, "c"); dot(11, 6, "c");
    dot(18, 16, "d");
    dot(10, 8, "w"); dot(9, 10, "w"); dot(9, 12, "w"); dot(8, 13, "w");
    dot(15 - roll, 14 - Math.floor(roll * 0.5), "w");
    dot(14 - roll, 13, "p");
    dot(12, 13, "w");

    return canvas;
  };
})();
return wooden_pill_counting_tray_8bit;
},
function(){
const electric_butter_churner_8bit = (() => {
  const palette = {"k":"#384254","m":"#8da1b8","b":"#a2c9c4","g":"#d4eefc","w":"#ffffff","c":"#f7eed2","y":"#f5c436","r":"#ee4a44"};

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
    const spin = Math.floor(t / 6) % 3;
    // Top cap
    box(8, 3, 6, 2, "m");
    box(6, 5, 10, 2, "b");
    // Clear glass jar with cream & rotating paddles
    box(6, 7, 10, 8, "g");
    box(7, 10, 8, 5, "c");
    line(10, 6, 10, 14, "k");
    const pw = spin === 0 ? 3 : spin === 1 ? 2 : 1;
    box(11 - pw, 11, pw * 2, 1, "m");
    box(11 - pw, 13, pw * 2, 1, "m");
    // Golden butter lumps gathering
    dot(8 + spin, 12, "y"); dot(12 - spin, 11, "y"); dot(10, 13, "y");
    // Vertical glass highlight
    line(7, 7, 7, 13, "w");
    // Mint base unit & power light
    box(5, 15, 12, 5, "b");
    box(5, 19, 12, 1, "k");
    dot(8, 17, "k");
    dot(14, 17, t % 12 < 6 ? "y" : "r");

    return canvas;
  };
})();
return electric_butter_churner_8bit;
},
function(){
const bamboo_dragonfly_launcher_8bit = (() => {
  const palette = {"d":"#5e361c","w":"#c27b42","h":"#ebb06b","g":"#2e9143","l":"#72db65","r":"#d93636","s":"#d8f5d8"};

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
    const lift = Math.round(Math.max(0, Math.sin(t / 36 * Math.PI * 2)) * 4);
    const spin = t % 4 < 2;
    const bw = spin ? 7 : 3;
    // Wooden handle launcher
    box(9, 12, 4, 8, "w");
    line(9, 12, 9, 19, "h");
    box(8, 12, 6, 2, "d");
    // Pull cord & red knob
    line(13, 15, 16 + (lift > 0 ? 2 : 0), 15, "r");
    dot(17 + (lift > 0 ? 2 : 0), 15, "r");
    // Flying green bamboo dragonfly!
    const ry = 8 - lift;
    line(10, ry, 10, ry + 5, "h");
    box(11 - bw, ry, bw * 2, 2, "l");
    box(11 - bw, ry + 1, bw * 2, 1, "g");
    dot(10, ry, "w");
    if (spin && lift > 0) { dot(11 - bw - 1, ry, "s"); dot(11 + bw, ry, "s"); }

    return canvas;
  };
})();
return bamboo_dragonfly_launcher_8bit;
},
function(){
const glass_dip_pen_rest_8bit = (() => {
  const palette = {"d":"#235f87","m":"#479cc4","l":"#8ad7ef","w":"#f2fcff"};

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
    const sh = 2 + Math.floor((t / 48) * 18);
    const rows = [
      "...ll........ll...",
      "..llll......llll..",
      ".llllll....llllll.",
      ".lmmmmmllllmmmmml.",
      ".mmmmmmmmmmmmmmmm.",
      ".mddddddddddddddm.",
      "..dddddddddddddd.."
    ];
    paint(rows, 2, 8);
    for (let y = 8; y <= 14; y++) {
      if (sh >= 3 && sh <= 18 && rows[y - 8][sh - 2] && rows[y - 8][sh - 2] !== ".") {
        dot(sh, y, "w");
      }
    }
    line(5, 17, 16, 17, "l");

    return canvas;
  };
})();
return glass_dip_pen_rest_8bit;
}
]);
