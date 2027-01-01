window.pixelBatch("9391-8bit",[
function(){
const body_wink_eye_8bit = (() => {
  const S = 24, N = 48;
  const K = "#2b171b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    dot(x, y, "#ffffff");
    dot(x - 1, y, "#ffd64a"); dot(x + 1, y, "#ffd64a");
    dot(x, y - 1, "#ffd64a"); dot(x, y + 1, "#ffd64a");
    if (r >= 2) {
      dot(x - 2, y, "#eb9d28"); dot(x + 2, y, "#eb9d28");
      dot(x, y - 2, "#eb9d28"); dot(x, y + 2, "#eb9d28");
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const by = Math.round(Math.sin(ph * 2) * 0.7);
    const open = f >= 18 && f < 36;
    const half = (f >= 16 && f < 18) || (f >= 36 && f < 38);

    // Cute soft pink rosy cheek oval beneath eye (gentle pink edge, zero boxiness)
    const blushY = 17 + by;
    for (let x = 8; x <= 15; x++) dot(x, blushY - 1, "#ffadc0");
    for (let x = 7; x <= 16; x++) {
      dot(x, blushY, (x === 7 || x === 16) ? "#f28aa3" : (x === 9 || x === 14) ? "#ffeef2" : "#ff9fb5");
    }
    for (let x = 8; x <= 15; x++) dot(x, blushY + 1, "#f28aa3");

    // Soft slender warm-brown curved eyebrow (drawn gently with post, no heavy outline)
    const browY = (open ? 4 : 6) + by;
    for (let x = 7; x <= 15; x++) {
      const arch = (x >= 9 && x <= 13) ? -1 : 0;
      dot(x, browY + arch, x >= 9 && x <= 12 ? "#c77d42" : "#8c4a26");
    }

    if (open) {
      // Sparkling open bright-brown round eye
      const cy = 11 + by;
      const rows = [
        "....BBBBBBBBB...",
        "..BBWWWWWWWWWBB.",
        ".BWWWWWIIIIIWWB.",
        "BWWWWWiWIIIIIWWB",
        "BWWWWWIiiiiIIWWB",
        "BWWWWWIiiiIWIWWB",
        ".BWWWWWiiiiWWWB.",
        "..BBWWWWWWWWWBB."
      ];
      const pal = {
        B: "#592b18",
        W: "#ffffff",
        I: "#6e361a",
        i: "#d98c3f"
      };
      for (let j = 0; j < rows.length; j++) {
        for (let i = 0; i < rows[j].length; i++) {
          const ch = rows[j][i];
          if (ch !== ".") px(4 + i, cy - 3 + j, pal[ch]);
        }
      }
      px(19, cy - 2, "#7a3e22"); px(20, cy - 3, "#592b18");
      px(19, cy, "#592b18");
      px(11, cy + 2, "#ffd178"); px(12, cy + 2, "#ffd178");
      px(10, cy - 1, "#ffffff"); px(10, cy, "#ffffff");
    } else if (half) {
      // Smooth mid-blink transition arc
      const ey = 12 + by;
      for (let x = 5; x <= 17; x++) {
        const arc = x >= 8 && x <= 14 ? -1 : (x === 5 || x === 17 ? 1 : 0);
        px(x, ey + arc, "#6e381f");
      }
      px(18, ey, "#6e381f"); px(19, ey - 1, "#522614");
    } else {
      // Adorable shallow smiling warm-chocolate wink crescent with upturned corner lashes!
      const ey = 12 + by;
      for (let x = 6; x <= 16; x++) {
        const dx = (x - 11) / 5;
        const y = ey - 2 + Math.round(dx * dx * 2.2);
        px(x, y, x >= 8 && x <= 14 ? "#b86b35" : "#6e381f");
        if (x >= 7 && x <= 15) px(x, y + 1, "#4d2415");
      }
      // Silky crest shine dot
      px(9, ey - 2, "#f2be79"); px(10, ey - 2, "#ffebb3");
      // Dainty upturned outer corner eyelashes (right) & tiny left flick
      px(17, ey - 1, "#783c20"); px(18, ey - 2, "#592b18");
      px(17, ey + 1, "#6e381f");
      px(5, ey - 1, "#783c20");
    }

    // Twinkling golden wink star sparkles
    const sp1 = [1, 2, 1, 0, 0, 1, 2, 1][Math.floor(((f + 2) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 1, 0, 0, 0][Math.floor(((f + 22) % 48) / 6)];
    if (sp1 > 0) spark(19, 4 + by, sp1);
    if (sp2 > 0) spark(4, 16 - by, sp2 === 2 ? 1 : 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return body_wink_eye_8bit;
},
function(){
const body_thumbs_up_8bit = (() => {
  const S = 24, N = 48;
  const K = "#26171d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(ox + i, oy + j, pal[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const handRows = [
    ".......HSS......",
    ".......HSN......",
    "......HHSS......",
    "......HsSS......",
    ".....HHSSSsssss.",
    "BBBBWWHHSSSHHSSs",
    "bbbBWWSSSSSsssss",
    "bbbBWWSSSSSHHSSs",
    "BBBbwWSSSSSsssss",
    "BBbBWwSSSSsHHSSs",
    "bGbbWwSSSSsssss.",
    "bbBbwWssssSHHSS.",
    "bbbbwWsssssSsss."
  ];
  const pal = {
    H: "#ffe4cc",
    S: "#ffc29c",
    s: "#d97a5b",
    N: "#fff0ed",
    W: "#ffffff",
    w: "#c4d2e0",
    b: "#2762b0",
    B: "#5ea4ed",
    G: "#ffd94a"
  };

  function draw(f) {
    let lift = 0, flash = 0;
    if (f >= 10 && f < 15) lift = 1;
    else if (f >= 15 && f < 25) { lift = -2; flash = 1; }
    else if (f >= 25 && f < 34) { lift = -1; flash = 2; }
    else lift = Math.sin((f / N) * Math.PI * 2) > 0.65 ? -1 : 0;

    art(3, 6 + lift, handRows, pal);

    // Extra finger crease shading accents
    px(13, 12 + lift, "#a64c42");
    px(13, 14 + lift, "#a64c42");
    px(13, 16 + lift, "#a64c42");

    // Golden pop rays bursting above thumb!
    if (flash === 1) {
      dot(11, 2, "#fff5bd"); dot(11, 3, "#ffd43b");
      dot(8, 3, "#ffd43b"); dot(7, 2, "#eb9528");
      dot(14, 3, "#ffd43b"); dot(15, 2, "#eb9528");
      dot(17, 6, "#ffd43b");
    } else if (flash === 2) {
      dot(11, 3, "#ffd43b");
      dot(8, 4, "#eb9528");
      dot(14, 4, "#eb9528");
    } else if (f % 24 < 6) {
      dot(15, 4 + lift, "#fff5bd");
      dot(16, 4 + lift, "#ffd43b");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return body_thumbs_up_8bit;
},
function(){
const body_pointing_finger_8bit = (() => {
  const S = 24, N = 48;
  const K = "#26171d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(ox + i, oy + j, pal[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // Unmistakable right-pointing silhouette: long extended index finger + notch below!
  const handRows = [
    ".....HHHH.......",
    "TTTWWSSSSHHSSHNN",
    "tTTWWSSSSSSsSSss",
    "tttWWSSSS.......",
    "tttWWSSSSHHSS...",
    "tttWWSSSSssss...",
    "tttwWSSSSsHSS...",
    "tGtwWsssssSss...",
    "tttwWsssssSs...."
  ];
  const pal = {
    H: "#ffe4cc",
    S: "#ffc29c",
    s: "#d97a5b",
    N: "#fff0ed",
    W: "#ffffff",
    w: "#c4d2e0",
    T: "#6cc6d6",
    t: "#21748f",
    G: "#ffd94a"
  };

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const by = Math.sin(ph) > 0.7 ? 1 : 0;

    // Double-tap forward poke!
    let ox = 0, tap = 0;
    if (f >= 10 && f < 17) {
      ox = f >= 12 && f <= 15 ? 2 : 1;
      tap = f >= 12 && f <= 15 ? 1 : 0;
    } else if (f >= 20 && f < 28) {
      ox = f >= 22 && f <= 26 ? 2 : 1;
      tap = f >= 22 && f <= 26 ? 2 : 0;
    }

    art(3 + ox, 8 + by, handRows, pal);
    // Subtle dark crease notch under index finger & between curled knuckles
    px(11 + ox, 11 + by, "#26171d");
    px(12 + ox, 11 + by, "#26171d");
    px(11 + ox, 14 + by, "#a64c42");

    // Tap pulse rays at fingertip
    const sx = 20 + ox, sy = 9 + by;
    if (tap === 1) {
      dot(sx, sy, "#fff5bd");
      dot(sx - 1, sy - 2, "#ffd43b");
      dot(sx - 1, sy + 2, "#ffd43b");
    } else if (tap === 2) {
      dot(sx, sy, "#ffffff");
      dot(sx + 1, sy, "#ffd43b");
      dot(sx, sy - 2, "#fff5bd"); dot(sx - 1, sy - 3, "#eb9528");
      dot(sx, sy + 2, "#fff5bd"); dot(sx - 1, sy + 3, "#eb9528");
    } else if (f % 24 < 6) {
      dot(sx - 1, sy - 2, "#ffd43b");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return body_pointing_finger_8bit;
},
function(){
const body_clapping_hands_8bit = (() => {
  const S = 24, N = 48;
  const K = "#26171d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(ox + i, oy + j, pal[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  // Warm rounded clapping palms with clear thumbs & fanned finger notches
  const leftPalm = [
    "...H.H..",
    "..HSHSH.",
    ".HSHSSH.",
    ".HSSSSs.",
    "HSSSSss.",
    "HSSSSss.",
    "HSSSsss.",
    ".SSsss..",
    "..SSss..",
    "..Sss..."
  ];
  const rightPalm = [
    "..B.B...",
    ".BbBbB..",
    ".BbbBbB.",
    ".bBbbbB.",
    ".BbbbbB.",
    ".BbbbbB.",
    ".Bbbbbb.",
    "..bbbb..",
    "..bbb...",
    "...bb..."
  ];
  const pal = {
    H: "#ffe4cc",
    S: "#ffc29c",
    s: "#d97d5f",
    B: "#f2bfa3",
    b: "#bf6d58"
  };

  function draw(f) {
    const c = f % 16;
    const closed = c >= 4 && c <= 7;
    const wide = c >= 10 && c <= 13;
    const sep = closed ? 0 : wide ? 2 : 1;
    const by = Math.sin((f / N) * Math.PI * 6) > 0.5 ? -1 : 0;

    // Right rear palm & left front palm clapping smoothly
    art(11 + sep, 7 + by, rightPalm, pal);
    art(6 - sep, 8 + by, leftPalm, pal);
    // Crisp finger separation notches
    px(8 - sep, 10 + by, "#a64d44");
    px(9 - sep, 11 + by, "#a64d44");
    px(14 + sep, 9 + by, "#8f3f3c");
    px(13 + sep, 10 + by, "#8f3f3c");

    // Crisp yellow sound clap lines & sparkles
    if (c === 5 || c === 6) {
      dot(11, 3, "#fff6bf"); dot(11, 4, "#ffd43b");
      dot(7, 4, "#ffd43b"); dot(6, 3, "#eb9528");
      dot(15, 4, "#ffd43b"); dot(16, 3, "#eb9528");
      dot(4, 7, "#ffd43b"); dot(19, 7, "#ffd43b");
    } else if (c === 4 || c === 7) {
      dot(11, 4, "#ffd43b");
      dot(8, 5, "#eb9528");
      dot(14, 5, "#eb9528");
    } else {
      dot(11, 4, "#ffd43b");
      dot(7, 5, "#eb9528");
      dot(15, 5, "#eb9528");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return body_clapping_hands_8bit;
},
function(){
const body_ear_listen_8bit = (() => {
  const S = 24, N = 48;
  const K = "#26171d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(ox + i, oy + j, pal[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const earRows = [
    "..HHHH...",
    ".HSSSSs..",
    "HSssDDss.",
    "HsdSHDdS.",
    "HsSHddDS.",
    "HSsDddDS.",
    "HssDddS..",
    ".HSsdSS..",
    ".HSsDdS..",
    "..HSSs...",
    "..HSSs...",
    "...ss...."
  ];
  const pal = {
    H: "#ffe5cc",
    S: "#ffc29c",
    s: "#e69170",
    d: "#bd6350",
    D: "#8f3f3c"
  };

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const by = Math.sin(ph * 2) > 0.65 ? -1 : 0;

    art(3, 6 + by, earRows, pal);

    // Three staggered blue sound wave arcs gliding inward right-to-left
    const cy = 12 + by;
    for (let k = 0; k < 3; k++) {
      const p = ((1 - ((f / 24) + k / 3) % 1) + 1) % 1;
      const rx = 12 + Math.round(p * 8);
      const env = Math.sin(p * Math.PI);
      if (env < 0.2) continue;
      const mainCol = env > 0.7 ? "#63cbff" : "#2f94e8";
      const hiCol = env > 0.7 ? "#d9f7ff" : "#80d4ff";
      const h = p > 0.55 ? 4 : p > 0.25 ? 3 : 2;
      for (let dy = -h; dy <= h; dy++) {
        const curve = Math.abs(dy) >= h - 1 && h >= 3 ? -1 : 0;
        const wx = rx + curve;
        px(wx, cy + dy, dy < 0 ? hiCol : mainCol);
      }
      if (env > 0.65) dot(rx - 1, cy - h, "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return body_ear_listen_8bit;
},
function(){
const body_bicep_strong_8bit = (() => {
  const S = 24, N = 48;
  const K = "#26171d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function art(ox, oy, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch !== "." && pal[ch]) px(ox + i, oy + j, pal[ch]);
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const armRelax = [
    "...........HHSS..",
    "..........HSSSsS.",
    "..........HsSSss.",
    "...........ssssS.",
    "............SSss.",
    ".....HHSS...SSss.",
    "....HSSSSs..SSss.",
    "..RRrSSSSSs.SSss.",
    ".RrRrrSSSSSsSSss.",
    ".RRRrrSSSSsSSsss.",
    ".rrRrrsssssssss..",
    "..rrR..ddddddd..."
  ];
  const armFlex = [
    "..........HHSS...",
    ".........HSSSsS..",
    ".........HsSSss..",
    "..........ssssS..",
    ".....HHH...SSss..",
    "....HSSSS..SSss..",
    "...HSSSSSs.SSss..",
    "..RRrSSSSSsSSss..",
    ".RrRrrSSSSsSSss..",
    ".RRRrrSSSSSSsss..",
    ".rrRrrsssssssss..",
    "..rrR..ddddddd..."
  ];
  const pal = {
    H: "#fff0de",
    S: "#ffc29e",
    s: "#d97a5b",
    d: "#96423d",
    R: "#ff7366",
    r: "#c9303b"
  };

  function draw(f) {
    const flexing = f >= 10 && f < 28;
    const peak = f >= 14 && f < 24;
    art(3, 7, flexing ? armFlex : armRelax, pal);

    // Extra bicep definition crease
    if (flexing) {
      px(11, 14, "#a85247");
      px(12, 13, "#a85247");
      px(8, 12, "#ffffff");
    }

    // Power flash rays & star sparkles above flexing bicep
    if (peak) {
      dot(9, 7, "#fff5bd"); dot(9, 6, "#ffd947");
      dot(6, 8, "#ffd947"); dot(5, 7, "#eb9524");
      dot(12, 8, "#ffd947");
      dot(5, 4, "#fff5bd"); dot(4, 4, "#ffd947"); dot(6, 4, "#ffd947");
      dot(5, 3, "#ffd947"); dot(5, 5, "#ffd947");
    } else if (flexing) {
      dot(9, 8, "#ffd947");
      dot(6, 9, "#eb9524");
      dot(18, 4, "#fff5bd");
    } else {
      dot(9, 8, "#ffd947");
      dot(6, 9, "#eb9524");
      dot(9, 6, "#fff5bd");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return body_bicep_strong_8bit;
},
function(){
const sci_atom_model_8bit = (() => {
  const S = 24, N = 48;
  const K = "#16192c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const orbits = [
    { tilt: -0.55, rx: 8.6, ry: 3.3, phase: 0.0 },
    { tilt: 0.55, rx: 8.6, ry: 3.3, phase: 2.1 },
    { tilt: Math.PI * 0.5, rx: 8.6, ry: 3.5, phase: 4.2 }
  ];

  function orbitPt(orb, a) {
    const ca = Math.cos(orb.tilt), sa = Math.sin(orb.tilt);
    const lx = Math.cos(a) * orb.rx;
    const ly = Math.sin(a) * orb.ry;
    return { x: 11.5 + lx * ca - ly * sa, y: 11.5 + lx * sa + ly * ca, depth: ly };
  }

  function drawRingHalf(orb, isFront, theta) {
    const steps = 56;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const p = orbitPt(orb, a);
      if ((p.depth >= 0) !== isFront) continue;
      let diff = ((theta - a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const trail = diff < 0.75;
      const col = trail ? "#b3f2ff" : (isFront ? "#4ca8f2" : "#1f58a8");
      px(p.x, p.y, col);
    }
  }

  function drawElectron(orb, theta, isFront) {
    const p = orbitPt(orb, theta);
    if ((p.depth >= 0) !== isFront) return;
    const ex = Math.round(p.x), ey = Math.round(p.y);
    dot(ex, ey, "#ffffff");
    dot(ex + 1, ey, "#45d4f5");
    dot(ex, ey + 1, "#2699c7");
    if (isFront) {
      dot(ex - 1, ey, "#a8f4ff");
      dot(ex, ey - 1, "#a8f4ff");
    }
  }

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) > 0.3;

    // 1. Back halves of 3 blue orbital rings
    for (const orb of orbits) drawRingHalf(orb, false, ph + orb.phase);

    // 2. Central glowing red atomic nucleus cluster
    const core = [
      ".rp.",
      "rHRr",
      "rRRr",
      ".dd."
    ];
    const cp = {
      H: "#ffffff",
      R: pulse ? "#ff5247" : "#e6353e",
      r: "#ff8c73",
      p: "#f2859f",
      d: "#96182c"
    };
    for (let j = 0; j < core.length; j++) {
      for (let i = 0; i < core[j].length; i++) {
        const ch = core[j][i];
        if (ch !== ".") px(10 + i, 10 + j, cp[ch]);
      }
    }

    // 3. Front halves of 3 blue orbital rings crossing in front of nucleus
    for (const orb of orbits) drawRingHalf(orb, true, ph + orb.phase);

    // 4. Three glowing cyan-white electrons orbiting cleanly
    for (const orb of orbits) drawElectron(orb, ph + orb.phase, false);
    for (const orb of orbits) drawElectron(orb, ph + orb.phase, true);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return sci_atom_model_8bit;
},
function(){
const sci_reflector_scope_8bit = (() => {
  const S = 24, N = 48;
  const K = "#161a29";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const gleam = ((f % 48) / 48) * 18 - 9;
    const flash = Math.sin(ph * 2) > 0.35;

    // Three-legged dark tripod & spreader bar
    line(11, 13, 11, 19, "#323850");
    line(8, 17, 15, 17, "#9bb0cc");
    line(11, 12, 6, 20, "#4a5373");
    line(12, 12, 17, 20, "#3a425e");
    px(6, 20, "#232638"); px(17, 20, "#232638");

    // Mount hub & brass knob + counterweight
    px(11, 11, "#6b7699"); px(12, 11, "#4a5373");
    px(11, 12, "#4a5373"); px(12, 12, "#2f354d");
    px(10, 12, "#e0aa3a");
    px(14, 14, "#4a5373");

    // Small finder scope on top edge
    line(6, 8, 11, 5, "#4a5373");

    // Iconic white Newtonian reflector tube pointing boldly up-right
    const ang = -0.58;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const cx = 11.5, cy = 8.8;
    for (let y = 2; y <= 16; y++) {
      for (let x = 2; x <= 20; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < -7.5 || u > 7.2 || Math.abs(v) > 2.8) continue;
        let col;
        if (u < -5.8) col = v < 0 ? "#4f5878" : "#25293d";
        else if (u > 5.5) col = v < 0 ? "#5a658a" : "#222638";
        else if (Math.abs(u + 1.5) < 0.8 || Math.abs(u - 2.0) < 0.8) col = v < 0 ? "#5c678c" : "#2a3047";
        else {
          col = v < -0.6 ? "#ffffff" : v < 1.1 ? "#dce7f2" : "#9eb0c4";
          if (Math.abs(u - gleam) < 1.3 && v < 1.0) col = "#ffffff";
        }
        px(x, y, col);
      }
    }

    // Reflective blue front mirror mouth facing up-right
    px(17, 5, flash ? "#ffffff" : "#9ee0ff");
    px(18, 5, "#4a9be6");
    px(17, 6, "#3a85d4");
    px(18, 6, "#1f477d");

    // Side eyepiece focuser sticking up-left near front mouth
    px(13, 4, "#4a5373");
    px(12, 3, "#6b7699");
    px(13, 3, "#dce8f5");

    // Twinkling night sky stars
    const sp1 = [1, 2, 1, 0, 0, 1, 2, 1][Math.floor(((f + 4) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 1, 0, 0, 0][Math.floor(((f + 22) % 48) / 6)];
    if (sp1 > 0) {
      dot(20, 3, "#fffbe0");
      if (sp1 === 2) {
        dot(19, 3, "#ffd447"); dot(21, 3, "#ffd447");
        dot(20, 2, "#ffd447"); dot(20, 4, "#ffd447");
      }
    }
    if (sp2 > 0) {
      dot(4, 4, "#fffbe0");
      if (sp2 === 2) { dot(3, 4, "#ffd447"); dot(5, 4, "#ffd447"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return sci_reflector_scope_8bit;
},
function(){
const sci_globe_earth_8bit = (() => {
  const S = 24, N = 48;
  const K = "#171929";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const continents = [
    { lon: -1.65, lat: 0.6, rl: 0.65, rt: 0.42, sand: false },
    { lon: -1.05, lat: -0.3, rl: 0.35, rt: 0.48, sand: false },
    { lon: 0.3, lat: 0.65, rl: 0.55, rt: 0.35, sand: false },
    { lon: 0.38, lat: 0.0, rl: 0.45, rt: 0.46, sand: true },
    { lon: 1.55, lat: 0.62, rl: 0.85, rt: 0.42, sand: false },
    { lon: 2.35, lat: -0.42, rl: 0.42, rt: 0.28, sand: true }
  ];

  function landType(lon, lat) {
    if (Math.abs(lat) > 1.2) return 2;
    for (const b of continents) {
      let dl = lon - b.lon;
      while (dl > Math.PI) dl -= Math.PI * 2;
      while (dl < -Math.PI) dl += Math.PI * 2;
      const d = Math.hypot(dl / b.rl, (lat - b.lat) / b.rt);
      if (d < 1.0) return b.sand && d < 0.55 ? 3 : 1;
    }
    return 0;
  }

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const tilt = 0.35;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const cx = 11, cy = 9.5, R = 6.1;

    // Turned mahogany wooden base pedestal
    px(10, 17, "#d9a23b"); px(11, 17, "#b0731e"); px(12, 17, "#6e4212");
    for (let x = 8; x <= 14; x++) px(x, 18, x < 11 ? "#bf7446" : x < 13 ? "#854529" : "#4d2419");
    for (let x = 6; x <= 16; x++) {
      px(x, 19, x < 10 ? "#d99260" : x < 14 ? "#914d2e" : "#522518");
      px(x, 20, x < 11 ? "#7a3b24" : "#3d1c13");
    }

    // Blue tilted Earth globe with continuous 3D rotation
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const nx = (x - cx) / R, ny = (y - cy) / R;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2));
        const rx = nx * ct - ny * st;
        const ry = nx * st + ny * ct;
        const lat = -Math.asin(Math.max(-1, Math.min(1, ry)));
        const lon = Math.atan2(rx, nz) - ph;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * nz;
        const k = landType(lon, lat);
        let col;
        if (k === 2) col = l > 0.45 ? "#ffffff" : "#c7dcf0";
        else if (k === 3) col = l > 0.45 ? "#edd48c" : "#b89b56";
        else if (k === 1) col = l > 0.62 ? "#7de067" : l > 0.3 ? "#3ba348" : "#1c6131";
        else col = l > 0.86 ? "#b8ecff" : l > 0.55 ? "#4aa8f0" : l > 0.25 ? "#216bc7" : "#0e387a";
        if (Math.hypot(nx + 0.38, ny + 0.42) < 0.24 && l > 0.68) col = "#ffffff";
        px(x, y, col);
      }
    }

    // Antique brass meridian C-arm sweeping right side from top pole to bottom pole
    const arcR = R + 1.9;
    for (let i = 0; i <= 20; i++) {
      const a = -Math.PI * 0.5 + tilt + (i / 20) * Math.PI;
      const mx = Math.round(cx + Math.cos(a) * arcR);
      const my = Math.round(cy + Math.sin(a) * arcR);
      px(mx, my, my < 8 ? "#ffe880" : my < 14 ? "#d99f2b" : "#8f5d1a");
    }
    // Pole pins & stem joining wooden base
    px(cx + Math.round(st * (R + 1.6)), cy - Math.round(ct * (R + 1.6)), "#ffe880");
    px(cx - Math.round(st * (R + 1.6)), cy + Math.round(ct * (R + 1.6)), "#c98f28");
    px(11, 16, "#f2c64d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return sci_globe_earth_8bit;
},
function(){
const sci_battery_bulb_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1d1624";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, post;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const redWire = [
    [5, 6], [5, 5], [6, 4], [7, 4], [8, 4], [9, 4], [10, 4],
    [11, 5], [11, 6], [11, 7], [11, 8], [11, 9], [11, 10],
    [11, 11], [11, 12], [11, 13], [12, 14]
  ];
  const blueWire = [
    [5, 18], [5, 19], [6, 20], [7, 20], [8, 20], [9, 20], [10, 20],
    [11, 20], [12, 20], [13, 20], [14, 20], [15, 20], [16, 20],
    [17, 20], [18, 19], [19, 18], [19, 17], [19, 16], [19, 15], [18, 14]
  ];

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const bright = Math.sin(ph * 2) > -0.15;
    const rPulse = Math.floor((f % 24) / 24 * redWire.length);
    const bPulse = Math.floor(((f + 12) % 24) / 24 * blueWire.length);

    // Connecting insulated red (+) and blue (-) wires with moving current spark!
    redWire.forEach(([x, y], i) => {
      px(x, y, Math.abs(i - rPulse) <= 1 ? "#fff7c2" : "#d9343e");
    });
    blueWire.forEach(([x, y], i) => {
      px(x, y, Math.abs(i - bPulse) <= 1 ? "#c9f7ff" : "#2e8ab8");
    });

    // Classic red dry-cell battery on left
    px(5, 7, "#dce8f5");
    for (let x = 3; x <= 7; x++) {
      px(x, 8, x === 4 ? "#ffe480" : x < 7 ? "#e0a534" : "#996518");
      for (let y = 9; y <= 15; y++) {
        px(x, y, x === 4 ? "#ff7a66" : x < 7 ? "#d92f3a" : "#8f1526");
      }
      px(x, 16, x < 6 ? "#544e69" : "#2a2738");
      px(x, 17, x < 6 ? "#b8cae0" : "#5e7087");
    }
    // Yellow lightning bolt mark on battery front
    px(5, 10, "#fff6b0");
    px(4, 12, "#fff6b0"); px(5, 12, "#ffd43b"); px(6, 11, "#ffd43b");
    px(5, 13, "#fff6b0"); px(4, 14, "#ffd43b");

    // Blue-slate porcelain socket base & brass terminal screws
    for (let x = 13; x <= 17; x++) {
      px(x, 13, x < 16 ? "#5c7ca8" : "#2a3e5e");
      px(x, 14, x < 16 ? "#4c6a94" : "#22324d");
      px(x, 15, x < 16 ? "#3f5980" : "#1c2a40");
    }
    px(12, 14, "#f2c64d"); px(18, 14, "#f2c64d");

    // Brass threaded screw collar
    for (let x = 14; x <= 16; x++) {
      px(x, 11, x === 14 ? "#ffe480" : "#b87c24");
      px(x, 12, x === 15 ? "#f2c64d" : "#7d4f16");
    }

    // Glowing yellow glass miniature bulb (豆電球)
    const bulb = [
      ".LLL.",
      "LWWWL",
      "LWYWL",
      "LYFYL",
      ".yyy."
    ];
    const bp = bright ? {
      L: "#ffda38",
      W: "#ffffff",
      Y: "#fff7ad",
      F: "#ffad24",
      y: "#ffc938"
    } : {
      L: "#e6a829",
      W: "#fff8cc",
      Y: "#ffe066",
      F: "#d97a1c",
      y: "#d99b26"
    };
    for (let j = 0; j < bulb.length; j++) {
      for (let i = 0; i < bulb[j].length; i++) {
        const ch = bulb[j][i];
        if (ch !== ".") px(13 + i, 6 + j, bp[ch]);
      }
    }

    // Radiating light rays bursting around bulb!
    const rc = bright ? "#fff6b3" : "#ffd24a";
    dot(15, 3, rc); if (bright) dot(15, 2, "#ffb829");
    dot(11, 4, rc); dot(19, 4, rc);
    dot(20, 7, rc); if (bright) dot(21, 7, "#ffb829");
    dot(20, 10, "#ffd24a");
    if (bright) {
      dot(10, 3, "#ffb829");
      dot(20, 3, "#ffb829");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    draw(f);
    flush();
    return canvas;
  };
})();
return sci_battery_bulb_8bit;
}
]);
