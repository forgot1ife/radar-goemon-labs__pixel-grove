window.pixelBatch("9381-8bit",[
function(){
const play_hanafuda_card_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1d1421";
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
  function spark(x, y, big, c1, c2) {
    dot(x, y, c2);
    if (big) {
      dot(x - 1, y, c1); dot(x + 1, y, c1);
      dot(x, y - 1, c1); dot(x, y + 1, c1);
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

  const cardRows = [
    "BBBBBBBBBBBBBB",
    "BSHrRRHSSSSSSB",
    "BSrRRRRHSSSSSB",
    "BSRRRRRHSSSSSB",
    "BSHRRRHSSSWWSB",
    "BSSSSSSSWWKWKB",
    "BSSSSSWWWRWWWB",
    "BSSSSSWWWYWWsB",
    "BSSSSSSSWKKsSB",
    "BGGgSSSggWKKsB",
    "BgGgTTgGGgSKsB",
    "BGGTTgGGgGGgSB",
    "BTtTGGGTTgGGgB",
    "BTTTggTTTTGGgB",
    "BBBBBBBBBBBBBB"
  ];
  const cardBackEdge = "#cbb89e";

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const tilt = Math.sin(ph);
    const by = Math.round(Math.sin(ph * 2) * 0.7);
    const ox = 5 + (tilt > 0.6 ? 1 : tilt < -0.6 ? -1 : 0);
    const oy = 4 + by;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    const pal = {
      B: "#251c30",
      S: "#fbf0d8",
      s: "#ecd5b2",
      H: pulse > 0.55 ? "#ffd49c" : "#f7dec0",
      R: pulse > 0.6 ? "#ff4a3f" : "#dc2434",
      r: pulse > 0.5 ? "#ffcf8a" : "#ff8759",
      G: "#287c42",
      g: "#64bd58",
      T: "#663624",
      t: "#a6623a",
      W: "#ffffff",
      K: "#1b1829",
      Y: "#f5b83b"
    };

    for (let j = 1; j <= cardRows.length; j++) {
      for (let i = 1; i <= 14; i++) {
        px(ox + i, oy + j, j === cardRows.length ? "#8f7d6e" : cardBackEdge);
      }
    }
    art(ox, oy, cardRows, pal);

    // Subtle diagonal sheen moving across card face
    const shine = ((f % 48) / 48) * 26 - 6;
    for (let j = 1; j < cardRows.length - 1; j++) {
      const sx = Math.round(shine - j * 0.5);
      if (sx >= 1 && sx <= 12) {
        const idx = (oy + j) * S + (ox + sx);
        if (g[idx] === pal.S || g[idx] === pal.s || g[idx] === pal.H) g[idx] = "#fffaf0";
      }
    }

    // Thick hanafuda folded back rim at bottom
    for (let i = 1; i <= 14; i++) px(ox + i, oy + 15, "#2c2238");

    const sp1 = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(((f + 2) % 48) / 6)];
    const sp2 = [0, 0, 0, 0, 1, 2, 1, 0][Math.floor(((f + 10) % 48) / 6)];
    if (sp1 > 0) spark(ox + 15, oy - 1, sp1 === 2, "#f5aa28", "#fff9cf");
    if (sp2 > 0) spark(ox - 2, oy + 3, sp2 === 2, "#ff8b4a", "#fff7cc");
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
return play_hanafuda_card_8bit;
},
function(){
const play_karuta_cards_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1d1a26";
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
  function spark(x, y, big) {
    dot(x, y, "#fffbe0");
    if (big) {
      dot(x - 1, y, "#f5bd2e"); dot(x + 1, y, "#f5bd2e");
      dot(x, y - 1, "#f5bd2e"); dot(x, y + 1, "#f5bd2e");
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

  const backCard = [
    "GGGGGGGGGG",
    "GwwwwWWWWG",
    "GwLLtLLWWG",
    "GwWlpPWwWG",
    "GwpPPppWWG",
    "GwPPPPpWWG",
    "GwPpPPpWWG",
    "GwwPPpwwWG",
    "GwwwwWWWWG",
    "GwwwwWWWWG",
    "GggggggggG",
    "GGGGGGGGGG"
  ];
  const frontCard = [
    "GGGGGGGGGG",
    "GWWWWWWWWG",
    "GWWwwGGGWG",
    "GWWWWgbKWG",
    "GWWwggbbYG",
    "GWgggGbwWG",
    "GWWwwWWPWG",
    "GWtTTTtPWG",
    "GWTttTWWWG",
    "GWWWWWWWWG",
    "GggggggggG",
    "GGGGGGGGGG"
  ];
  const pal = {
    G: "#1c5e3a",
    g: "#45ad5c",
    W: "#fffdf8",
    w: "#dce4de",
    L: "#4ea84b",
    t: "#6e3e28",
    T: "#995c3a",
    P: "#ff7e9c",
    p: "#ffc2cf",
    l: "#fff0f4",
    b: "#7ec44e",
    K: "#1d1a26",
    Y: "#f5b532"
  };

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const backBob = Math.sin(ph) > 0.7 ? -1 : 0;
    art(3, 5 + backBob, backCard, pal);

    // Front card hops briskly twice per loop
    let hop = 0, pop = 0;
    if (f >= 8 && f < 22) {
      const u = (f - 8) / 14;
      if (u < 0.18) hop = 1;
      else if (u < 0.65) {
        hop = -Math.round(Math.sin((u - 0.18) / 0.47 * Math.PI) * 3.2);
        pop = 1;
      } else {
        hop = -Math.round(Math.sin((u - 0.65) / 0.35 * Math.PI) * 1.0);
      }
    } else if (f >= 28 && f < 38) {
      const u = (f - 28) / 10;
      hop = -Math.round(Math.sin(u * Math.PI) * 2.1);
      if (u > 0.25 && u < 0.75) pop = 2;
    }

    // Cast shadow edge on back card
    const fx = 10, fy = 8 + hop;
    for (let j = 1; j <= 11; j++) {
      const sy = fy + j;
      if (sy >= 5 + backBob && sy <= 15 + backBob) px(fx - 1, sy, "#a6b5ab");
    }

    // Subtle cardboard thickness on bottom edge of front card
    for (let i = 1; i <= 9; i++) px(fx + i, fy + 12, "#9cb0a3");
    art(fx, fy, frontCard, pal);

    // Pop sparkle & motion ticks when card leaps
    if (pop === 1) {
      spark(fx + 10, fy - 2, true);
      dot(fx + 2, fy - 2, "#f5bd2e");
      dot(fx + 5, fy - 3, "#fff6bf");
      dot(fx + 11, fy + 2, "#f5bd2e");
    } else if (pop === 2) {
      spark(fx + 10, fy - 1, false);
      dot(fx + 4, fy - 2, "#f5bd2e");
    } else if (f % 24 < 6) {
      spark(fx + 10, fy - 1, false);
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
return play_karuta_cards_8bit;
},
function(){
const play_claw_machine_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1e1a2c";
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

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.7);
    const sway = Math.round(Math.sin(ph + 0.9) * 1.0);
    const open = Math.sin(ph) < -0.35 ? 1 : 0;
    const ledOn = Math.sin(ph * 2) > 0;

    const cx = 11 + sway;
    const hubY = 6 + bob;

    // Top ceiling mount block & steel cable
    for (let i = -2; i <= 2; i++) px(11 + i, 2, i < 0 ? "#8da3c4" : "#3a455e");
    for (let y = 3; y < hubY - 1; y++) {
      const kx = Math.round(11 + sway * ((y - 3) / Math.max(1, hubY - 4)));
      px(kx, y, y % 2 === 0 ? "#dbeeff" : "#6b82a6");
    }

    // Rear middle prong behind capsule
    for (let y = hubY + 2; y <= hubY + 8; y++) px(cx, y, "#3a4966");

    // Round pink prize capsule (frosted dome + crisp white rim + vibrant pink shell)
    const capY = hubY + 8;
    const cap = [
      "..BBBBBB..",
      ".BWWLLYYB.",
      "BWwLLLYYBB",
      "BSSSSSSSSB",
      "BppPPPPPpB",
      "BPPPPPPPPB",
      ".BPppppPB.",
      "..bbbbbb.."
    ];
    const cp = {
      B: "#82b4d9",
      W: "#ffffff",
      w: "#dcf2ff",
      L: "#b3e2fa",
      Y: "#ffd352",
      S: "#f5f2f7",
      P: "#ea5294",
      p: "#ff9cc6",
      b: "#9e1f58"
    };
    for (let j = 0; j < cap.length; j++) {
      for (let i = 0; i < cap[j].length; i++) {
        const ch = cap[j][i];
        if (ch !== ".") px(cx - 4 + i, capY - 3 + j, cp[ch]);
      }
    }

    // Left & right gleaming silver claw arms gripping sides of capsule
    const sp = open ? 1 : 0;
    const drawClaw = (dir) => {
      const x1 = cx + dir * 2 + (dir > 0 ? 1 : 0);
      const x2 = cx + dir * (5 + sp) + (dir > 0 ? 1 : 0);
      const x3 = cx + dir * (6 + sp) + (dir > 0 ? 1 : 0);
      const x4 = cx + dir * (4 + sp) + (dir > 0 ? 1 : 0);
      px(x1, hubY + 2, "#e0f0ff");
      px(x1 + dir, hubY + 3, "#a8c2e0");
      px(x2, hubY + 4, "#eef7ff");
      px(x2, hubY + 5, "#424a66");
      px(x3, hubY + 6, "#a8c2e0");
      px(x3, hubY + 7, "#647a9e");
      px(x3, hubY + 8, "#4c5f80");
      px(x3 - dir, hubY + 9, "#7d96ba");
      px(x4, hubY + 10, "#4c2b3d");
    };
    drawClaw(-1);
    drawClaw(1);

    // Chrome crane motor housing drum
    for (let i = -3; i <= 4; i++) {
      px(cx + i, hubY - 1, i < 1 ? "#8aa2c4" : "#3b4761");
      px(cx + i, hubY, i === -1 || i === 0 ? "#ffffff" : i < 3 ? "#b8cee8" : "#556a8c");
      px(cx + i, hubY + 1, i < 0 ? "#d4e6fa" : i < 3 ? "#7a92b8" : "#3d4e6b");
      px(cx + i, hubY + 2, "#35435e");
    }
    px(cx - 2, hubY + 1, "#2c334a");
    px(cx + 3, hubY + 1, "#2c334a");
    px(cx, hubY + 1, ledOn ? "#fff5b0" : "#ffaa24");
    px(cx + 1, hubY + 1, ledOn ? "#ffd447" : "#d97a1c");

    // Twinkling sparkle near capsule
    const spR = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(((f + 16) % 48) / 6)];
    if (spR > 0) {
      dot(cx + 7, capY - 4, "#fffbe0");
      if (spR === 2) {
        dot(cx + 6, capY - 4, "#ffd447");
        dot(cx + 8, capY - 4, "#ffd447");
        dot(cx + 7, capY - 5, "#ffd447");
        dot(cx + 7, capY - 3, "#ffd447");
      }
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
return play_claw_machine_8bit;
},
function(){
const play_arcade_button_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1a1524";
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

  const baseRows = [
    "...BBBBBBBBBBBB...",
    ".BBCCCCCCCCCCCCBB.",
    "BBCVVVVVVVVVVVVCBB",
    "BCVVVVVVVVVVVVVVCB",
    "BCVVVVVVVVVVVVVVCB",
    "BBDVVVVVVVVVVVVDBB",
    ".BBDDDDDDDDDDDDBB.",
    "..BBbDDDDDDDDbBB..",
    "...TTTTGGGGTTTT...",
    "....TTTTTTTTTT...."
  ];
  const capUp = [
    "..RRRRRRRR..",
    ".RHHhRRRRrR.",
    "RHWwRRRRRRrR",
    "RRhRRRRRRrrR",
    "RrrRRRRRRrrR",
    "RSRRRRRRrrrR",
    "RSRRRRRRrrRR",
    ".RrrrrrrrrR."
  ];
  const capDown = [
    "..RRRRRRRR..",
    ".RHHhRRRRrR.",
    "RHWwRRRRRRrR",
    "RRhRRRRRRrrR",
    "RrrRRRRRRrrR",
    ".RrrrrrrrrR."
  ];

  function draw(f) {
    let press = 0, glow = 0;
    if (f >= 12 && f < 17) {
      press = (f - 12) / 5;
      glow = press;
    } else if (f >= 17 && f < 28) {
      press = 1;
      glow = 0.85 + 0.15 * Math.sin((f - 17) * 1.2);
    } else if (f >= 28 && f < 37) {
      const u = (f - 28) / 9;
      press = 1 - u;
      glow = Math.max(0, 1 - u * 1.3);
    } else {
      glow = 0.1 + 0.08 * Math.sin((f / N) * Math.PI * 2);
    }

    const bPal = {
      B: "#25263b",
      C: glow > 0.55 ? "#ff9c59" : "#6c7599",
      V: "#150e1c",
      D: "#383d59",
      b: "#5c6487",
      T: "#3d3145",
      G: "#c99228"
    };
    art(3, 10, baseRows, bPal);

    const lit = glow > 0.5;
    const cPal = lit ? {
      R: "#ff5c42",
      r: "#ff2e36",
      H: "#fff2b3",
      h: "#ffc973",
      W: "#ffffff",
      w: "#fff8d6",
      S: "#ffe599"
    } : {
      R: "#d62932",
      r: "#8c1324",
      H: "#ff9b7d",
      h: "#ff6654",
      W: "#ffffff",
      w: "#ffe6d1",
      S: "#ff7e66"
    };

    const dy = press > 0.55 ? 2 : press > 0.2 ? 1 : 0;
    art(6, 6 + dy, dy >= 2 ? capDown : capUp, cPal);

    // Bright press glow rays radiating from top of domed button
    if (glow > 0.45) {
      const rc = glow > 0.78 ? "#fff5b3" : "#ffbe47";
      const yTop = 4 + dy;
      dot(11, yTop - 1, rc); dot(12, yTop - 1, rc);
      dot(11, yTop - 2, "#ff9933");
      dot(6, yTop, rc); dot(5, yTop - 1, "#ff9933");
      dot(17, yTop, rc); dot(18, yTop - 1, "#ff9933");
      dot(3, yTop + 4, "#ffbe47");
      dot(20, yTop + 4, "#ffbe47");
    } else if (f % 24 < 6) {
      dot(17, 5, "#fff2ad");
      dot(18, 5, "#ffc64a");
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
return play_arcade_button_8bit;
},
function(){
const med_medical_chart_8bit = (() => {
  const S = 24, N = 48;
  const K = "#171b2b";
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

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const curl = Math.round(1 + (0.5 + 0.5 * Math.sin(ph)) * 1.4);
    const shine = ((f % 48) / 48) * 14 - 4;

    // Blue plastic clipboard base
    for (let y = 4; y <= 20; y++) {
      for (let x = 4; x <= 16; x++) {
        if ((x === 4 || x === 16) && (y === 4 || y === 20)) continue;
        let c = "#2c6bc0";
        if (x === 4 || y === 4) c = "#6fb2f2";
        else if (x === 16 || y === 20) c = "#153d78";
        px(x, y, c);
      }
    }

    // White chart sheet with animated curled bottom-right corner
    const sx0 = 6, sy0 = 6, sx1 = 14, sy1 = 18;
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const d = (sx1 - x) + (sy1 - y);
        if (d < curl) {
          px(x, y, "#9eb2c9");
        } else if (d === curl) {
          px(x, y, "#d1dce8");
        } else {
          px(x, y, y === sy0 ? "#dbe4ed" : (x === sx1 || y === sy1) ? "#e8eef5" : "#ffffff");
        }
      }
    }
    if (curl >= 2) {
      px(sx1 - curl, sy1 - 1, "#d1dce8");
      px(sx1 - 1, sy1 - curl, "#d1dce8");
    }

    // Raised red medical cross with sweeping glossy glint
    const cross = [[0, -1], [0, 0], [0, 1], [-1, 0], [1, 0], [0, -2], [0, 2], [-2, 0], [2, 0]];
    for (const [dx, dy] of cross) {
      const diag = dx + dy;
      let col = (dx < 0 || dy < 0) ? "#f24850" : "#cc2133";
      if (Math.abs(diag - (shine - 4)) < 1.2) col = "#ffc4bd";
      px(10 + dx, 10 + dy, col);
    }

    // Tiny heartbeat zigzag & check marks (no text)
    px(7, 14, "#368ec9"); px(8, 13, "#368ec9"); px(9, 15, "#368ec9");
    px(10, 14, "#368ec9"); px(11, 14, "#9fb4cc"); px(12, 14, "#9fb4cc");
    px(7, 16, "#2ea861"); px(9, 16, "#9fb4cc"); px(10, 16, "#9fb4cc"); px(11, 16, "#9fb4cc");

    // Top chrome spring clip
    for (let x = 8; x <= 12; x++) px(x, 3, x === 10 ? "#ffffff" : "#a8bdd9");
    for (let x = 7; x <= 13; x++) {
      px(x, 4, "#eef5fc");
      px(x, 5, x === 7 || x === 13 ? "#5e7291" : "#a8bdd9");
    }

    // Green medical pen clipped on right edge
    const penGleam = 7 + Math.floor(((f % 48) / 48) * 10);
    px(18, 6, "#d9e6f5");
    px(19, 6, "#7b8fa8");
    for (let y = 7; y <= 16; y++) {
      px(18, y, y === penGleam ? "#d8ffe0" : y === 14 ? "#ffffff" : "#44ba72");
      px(19, y, y === 14 ? "#cad9e6" : "#1f734a");
    }
    // Pocket clip touching blue board
    px(17, 7, "#cbd9eb"); px(17, 8, "#cbd9eb"); px(17, 9, "#9cb2cc");
    // Silver cone tip
    px(18, 17, "#d9e6f5"); px(19, 17, "#6c809e");
    px(18, 18, "#295c41");

    // Twinkling sparkle near red cross
    const sp = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (sp > 0) {
      dot(13, 7, "#fffbe0");
      if (sp === 2) {
        dot(12, 7, "#ffd24a"); dot(14, 7, "#ffd24a");
        dot(13, 6, "#ffd24a"); dot(13, 8, "#ffd24a");
      }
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
return med_medical_chart_8bit;
},
function(){
const med_eye_drops_8bit = (() => {
  const S = 24, N = 48;
  const K = "#162133";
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

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const by = Math.sin(ph) > 0.65 ? 1 : 0;

    // Detached ribbed royal-blue screw cap resting lower-left
    const capRows = [
      ".KKK.",
      "cCCCc",
      "cdDCd",
      "cdDCd",
      ".ccc."
    ];
    const cp = { K: "#122647", C: "#4e9ff0", c: "#1d5ca8", d: "#7cc2fc", D: "#143e78" };
    for (let j = 0; j < capRows.length; j++) {
      for (let i = 0; i < capRows[j].length; i++) {
        const ch = capRows[j][i];
        if (ch !== ".") px(3 + i, 15 + j, cp[ch]);
      }
    }

    // Distinctly rounded-square tilted sky-blue eye drops bottle
    const bRows = [
      "...GGWWG...",
      "..GWllllG..",
      ".GWllLLllG.",
      "GWllBBBBllG",
      "GlQQBBbBQqG",
      "GqQQBBBBqqG",
      ".GqQQQQqqn.",
      "..GqQQqqnN.",
      "...gqqg.NN."
    ];
    const slosh = Math.sin(ph * 2) > 0;
    const bp = {
      G: "#4c91c9",
      g: "#2c689e",
      W: "#ffffff",
      l: "#d4f3ff",
      L: "#9adcf7",
      B: "#f5fafe",
      b: "#2a8cd9",
      Q: slosh ? "#46b3f0" : "#389ce0",
      q: "#1a6db8",
      n: "#c2ddf2",
      N: "#f0f8ff"
    };
    for (let j = 0; j < bRows.length; j++) {
      for (let i = 0; i < bRows[j].length; i++) {
        const ch = bRows[j][i];
        if (ch !== ".") px(5 + i, 3 + by + j, bp[ch]);
      }
    }

    // Outlined crystal aqua teardrop falling distinctly from nozzle tip!
    const cyc = f % 24;
    if (cyc < 6) {
      px(15, 13 + by, "#9ee6ff");
      px(15, 14 + by, "#3cb8f2");
    } else if (cyc < 19) {
      const u = (cyc - 6) / 13;
      const y = Math.min(19, 14 + by + Math.round(u * u * 5.0));
      px(15, y - 1, "#c7f5ff");
      px(14, y, "#4dbdff"); px(15, y, "#ffffff"); px(16, y, "#1d82cf");
      px(15, y + 1, "#2f9ee6");
    } else {
      dot(15, 20, "#2f9ee6");
      dot(13, 20, "#75d7ff");
      dot(17, 20, "#75d7ff");
      dot(15, 18, "#ffffff");
    }

    // Crisp clean sparkles
    const sp = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(((f + 6) % 48) / 6)];
    if (sp > 0) {
      dot(4, 5, "#fffbe0");
      if (sp === 2) {
        dot(3, 5, "#6dd6ff"); dot(5, 5, "#6dd6ff");
        dot(4, 4, "#6dd6ff"); dot(4, 6, "#6dd6ff");
      }
    }
    const sp2 = [0, 0, 0, 1, 2, 1, 0, 0][Math.floor(((f + 12) % 48) / 6)];
    if (sp2 > 0) dot(19, 12, sp2 === 2 ? "#ffd447" : "#6dd6ff");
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
return med_eye_drops_8bit;
},
function(){
const med_cotton_swab_jar_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1f2838";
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

  function swab(x0, y0, x1, y1) {
    const n = Math.max(1, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n);
      const sy = Math.round(y0 + (y1 - y0) * i / n);
      px(sx, sy, i % 2 === 0 ? "#ebe3d5" : "#c7baa4");
    }
    px(x1, y1 - 1, "#ffffff");
    px(x1 - 1, y1, "#edf4fa");
    px(x1, y1, "#ffffff");
    px(x1 + 1, y1, "#c9d6e3");
    px(x1, y1 + 1, "#dbe6f0");
  }

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 1.0);
    const lift = Math.round(Math.sin(ph * 2) * 0.6);

    // Peeking upright cotton swabs inside clear jar
    swab(8, 10, 6, 5);
    swab(15, 10, 17, 5);
    swab(11, 10, 10, 4);
    // Hero swaying swab on top
    swab(13, 10, 14 + sway, 3 + lift);

    // Packed white cotton head dome peeking at jar mouth
    for (let x = 6; x <= 17; x++) {
      px(x, 9, x % 2 === 0 ? "#ffffff" : "#dce6f0");
      px(x, 10, x % 2 === 0 ? "#e8f0f7" : "#c4d1de");
    }

    // Clear cylindrical jar body filled with packed swab sticks
    for (let y = 11; y <= 20; y++) {
      for (let x = 6; x <= 17; x++) {
        if (y === 20 && (x === 6 || x === 17)) continue;
        let col = (x % 2 === 0) ? "#f0e9dc" : "#ccc0ab";
        // Bottom white cotton buds band inside jar
        if (y === 19) col = (x % 2 === 0) ? "#ffffff" : "#ccd8e3";
        if (y === 20) col = "#87b5cc";
        // Pale aqua ribbon band around middle
        if (y === 15) col = x < 10 ? "#ffffff" : x < 14 ? "#8ad9ed" : "#449ec2";
        // Glass highlights & cool side edges
        if (x === 6) col = "#e6f7ff";
        else if (x === 7) col = "#ffffff";
        else if (x === 16) col = "#a6d8eb";
        else if (x === 17) col = "#5e8fb0";
        px(x, y, col);
      }
    }

    // Crisp front glass rim lip curve
    for (let x = 6; x <= 17; x++) {
      px(x, 11, x < 12 ? "#ffffff" : "#9fe3f5");
    }
    px(5, 11, "#7cc4de");
    px(18, 11, "#4a92b0");

    // Clean twinkling sparkles
    const sp1 = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(((f + 2) % 48) / 6)];
    const sp2 = [0, 0, 0, 1, 2, 1, 0, 0][Math.floor(((f + 18) % 48) / 6)];
    if (sp1 > 0) {
      dot(19, 4 + lift, "#fffbe0");
      if (sp1 === 2) {
        dot(18, 4 + lift, "#ffd65c"); dot(20, 4 + lift, "#ffd65c");
        dot(19, 3 + lift, "#ffd65c"); dot(19, 5 + lift, "#ffd65c");
      }
    }
    if (sp2 > 0) {
      dot(4, 8, "#ffffff");
      if (sp2 === 2) { dot(3, 8, "#8be3f7"); dot(5, 8, "#8be3f7"); }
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
return med_cotton_swab_jar_8bit;
},
function(){
const med_hand_sanitizer_8bit = (() => {
  const S = 24, N = 48;
  const K = "#162433";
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

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    let press = 0;
    if (f >= 8 && f < 15) press = 1;
    else if (f >= 15 && f < 23) press = 2;
    else if (f >= 23 && f < 30) press = 1;

    // Translucent aqua rounded pump bottle body
    const bx = 5, bw = 10, cx = 9;
    const wave = Math.sin(ph * 2) > 0 ? 1 : 0;
    for (let y = 9; y <= 20; y++) {
      for (let x = bx; x < bx + bw; x++) {
        if ((x === bx || x === bx + bw - 1) && (y === 9 || y === 20)) continue;
        let col;
        if (y === 9) col = x < 10 ? "#d9f5ff" : "#80c9e6";
        else if (y === 20) col = x < 10 ? "#91d4ed" : "#3a7d9e";
        else if (y === 10 || (y === 11 && x % 3 === wave)) col = y === 10 ? "#d8f6ff" : "#ffffff";
        else if (y >= 13 && y <= 17 && x >= bx + 1 && x <= bx + bw - 2) {
          col = x === bx + 1 ? "#ffffff" : x === bx + bw - 2 ? "#cbe0ed" : "#f0f8fc";
          if ((x === 9 && y >= 14 && y <= 16) || (y === 15 && x >= 8 && x <= 10)) col = "#24a892";
        } else {
          col = x <= bx + 1 ? "#d8f5ff" : x === bx + bw - 1 ? "#2b7a96" : (x === cx ? "#e6faff" : "#44bdd9");
          if (x === bx + 1 && y >= 11 && y <= 18) col = "#ffffff";
        }
        px(x, y, col);
      }
    }
    px(bx + 2, 18, "#aef5ff");

    // Ribbed teal screw collar neck
    for (let x = 7; x <= 12; x++) {
      px(x, 7, x % 2 === 0 ? "#8ce0ed" : "#2e87a3");
      px(x, 8, x % 2 === 0 ? "#389ab5" : "#1d5f78");
    }

    // White pump stem & nozzle spout
    const py = 2 + press;
    for (let y = py + 2; y < 7; y++) {
      px(9, y, "#f5fbff");
      px(10, y, "#adc2d4");
    }
    for (let x = 7; x <= 17; x++) {
      const droop = x >= 16 ? 1 : 0;
      px(x, py + droop, x < 15 ? "#ffffff" : "#d9ebf5");
      px(x, py + 1 + droop, x > 14 ? "#9fb7c9" : "#d4e6f2");
    }

    // Clear outlined aqua sanitizer droplet continuously cycling from nozzle
    const cyc = f % 24;
    if (cyc < 6) {
      px(17, py + 3, "#ffffff");
      px(17, py + 4, "#3ac4e6");
    } else if (cyc < 20) {
      const u = (cyc - 6) / 14;
      const y = Math.min(18, py + 5 + Math.round(u * u * 10));
      px(17, y - 1, "#c4f6ff");
      px(16, y, "#3ac4e6"); px(17, y, "#ffffff"); px(18, y, "#1d87ab");
      px(17, y + 1, "#2ba6cc");
    } else {
      dot(17, 19, "#2ba6cc");
      dot(15, 19, "#7ee6ff");
      dot(19, 19, "#7ee6ff");
    }

    // Hygienic sparkles
    const sp1 = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(((f + 34) % 48) / 6)];
    const sp2 = [0, 0, 1, 2, 1, 0, 0, 0][Math.floor(((f + 16) % 48) / 6)];
    if (sp1 > 0) {
      dot(19, 5, "#fffbe0");
      if (sp1 === 2) { dot(18, 5, "#69dcfa"); dot(20, 5, "#69dcfa"); dot(19, 4, "#69dcfa"); dot(19, 6, "#69dcfa"); }
    }
    if (sp2 > 0) {
      dot(18, 12, "#ffd447");
      if (sp2 === 2) { dot(17, 12, "#fff5bd"); dot(19, 12, "#fff5bd"); }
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
return med_hand_sanitizer_8bit;
},
function(){
const med_ointment_tube_8bit = (() => {
  const S = 24, N = 48;
  const K = "#16261f";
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

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const squeeze = 0.5 + 0.5 * Math.sin(ph);
    const bob = Math.sin(ph) > 0.6 ? 1 : 0;

    // Detached ribbed white cylinder screw cap lower-left
    const cap = [
      "wKKKw",
      "wWDWw",
      "wWDWw",
      "wWDWw",
      ".ddd."
    ];
    const cp = { K: "#1d2924", W: "#ffffff", w: "#d2e0df", D: "#9db3b0", d: "#8fa6a3" };
    for (let j = 0; j < cap.length; j++) {
      for (let i = 0; i < cap[j].length; i++) {
        const ch = cap[j][i];
        if (ch !== ".") px(3 + i, 15 + j, cp[ch]);
      }
    }

    // Diagonal white & green ointment tube (crisp green + on wide white body)
    const ca = Math.cos(0.72), sa = Math.sin(0.72);
    const cx = 10, cy = 9 + bob * 0.4;
    const shine = ((f % 48) / 48) * 10 - 5;

    for (let y = 2; y <= 18; y++) {
      for (let x = 2; x <= 18; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        let hw = 0, z = 0;
        if (u >= -8.2 && u < -6.4) { hw = 4.2; z = 1; }
        else if (u >= -6.4 && u <= 4.4) { hw = 4.0 - ((u + 6.4) / 10.8) * 0.8 - (Math.abs(u + 1.0) < 2 ? squeeze * 0.3 : 0); z = 2; }
        else if (u > 4.4 && u <= 5.9) { hw = 3.0 - (u - 4.4) * 1.1; z = 3; }
        else if (u > 5.9 && u <= 7.2) { hw = 1.2; z = 4; }
        if (!z || Math.abs(v) > hw) continue;

        let col;
        if (z === 1) {
          col = Math.floor(v + 5) % 2 === 0 ? "#dfe9f2" : "#7e93ab";
        } else if (z === 2) {
          const isBand = (u > -6.4 && u < -4.8) || (u > 3.0 && u < 4.4);
          const isCross = (Math.abs(u + 0.9) < 0.72 && Math.abs(v) < 2.0) || (Math.abs(v) < 0.72 && Math.abs(u + 0.9) < 2.0);
          if (isCross) col = Math.abs(u + v - shine) < 1.3 ? "#a6f0b0" : "#229656";
          else if (isBand) col = v < -0.5 ? "#5ec97e" : v < 1.2 ? "#288f55" : "#155939";
          else col = v < -1.0 ? "#ffffff" : v < 1.6 ? "#edf5f4" : "#bdd1cf";
        } else if (z === 3) {
          col = v < 0 ? "#edf5fa" : "#899eb5";
        } else {
          col = Math.floor(u * 2) % 2 === 0 ? "#d9e6f2" : "#6c8099";
        }
        px(x, y, col);
      }
    }

    // White cream swirl squeezed out of tip
    const big = squeeze > 0.55 ? 1 : 0;
    const tipX = 16, tipY = 15 + bob;
    px(tipX, tipY, "#ffffff");
    px(tipX + 1, tipY, "#edf6fa");
    px(tipX, tipY + 1, "#d5e3e8");
    px(tipX + 1, tipY + 1, "#ffffff");
    px(tipX + 2, tipY + 1, "#edf6fa");
    if (big) {
      px(tipX + 2, tipY + 2, "#ffffff");
      px(tipX + 3, tipY + 2, "#d5e3e8");
      px(tipX + 1, tipY + 2, "#c6d6db");
    } else {
      px(tipX + 2, tipY + 2, "#c6d6db");
    }

    // Clean sparkle above tube cross
    const sp1 = [0, 1, 2, 1, 0, 0, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (sp1 > 0) {
      dot(15, 5, "#fffbe0");
      if (sp1 === 2) {
        dot(14, 5, "#60d984"); dot(16, 5, "#60d984");
        dot(15, 4, "#60d984"); dot(15, 6, "#60d984");
      }
    }
    const sp2 = [0, 0, 0, 1, 2, 1, 0, 0][Math.floor(((f + 22) % 48) / 6)];
    if (sp2 > 0) dot(20, 13, sp2 === 2 ? "#ffd447" : "#60d984");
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
return med_ointment_tube_8bit;
},
function(){
const med_wheelchair_blue_8bit = (() => {
  const S = 24, N = 48;
  const K = "#171c2b";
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

  function draw(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) > 0.72 ? -1 : 0;

    // Rear handle grip & push post
    px(3, 4 + bob, "#3b3e52"); px(4, 4 + bob, "#636982"); px(5, 4 + bob, "#9fb3cf");
    for (let y = 5; y <= 12; y++) {
      px(6 + (y > 9 ? 1 : 0), y + bob, y % 2 === 0 ? "#dce8f5" : "#96abc7");
    }

    // Royal blue padded backrest
    for (let y = 5; y <= 11; y++) {
      const rx = 7 + (y > 9 ? 1 : 0);
      px(rx, y + bob, "#70b8f7");
      px(rx + 1, y + bob, y === 8 ? "#19488c" : "#2f78cf");
    }

    // Blue seat cushion
    for (let x = 8; x <= 15; x++) {
      px(x, 11 + bob, x < 13 ? "#7ec2fa" : "#3a89de");
      px(x, 12 + bob, "#1b4f99");
    }

    // Silver armrest & front frame leg hanger down to footrest
    for (let x = 8; x <= 14; x++) px(x, 9 + bob, x < 11 ? "#626882" : "#3e4157");
    px(14, 10 + bob, "#b0c3db"); px(14, 11 + bob, "#96abc7");
    for (let x = 9; x <= 15; x++) px(x, 13 + bob, "#a4b8d4");
    px(16, 13 + bob, "#dce8f5");
    px(16, 14 + bob, "#96abc7");
    px(17, 15 + bob, "#dce8f5");
    px(17, 16 + bob, "#96abc7");
    px(18, 17, "#6c7e9c");
    px(19, 17, "#42465c"); px(20, 17, "#686e8a"); px(21, 17, "#2e3142");
    for (let x = 11; x <= 17; x++) px(x, 15 + bob, "#7c91b0");

    // Small front spinning caster wheel (cx=17, cy=18, r=2)
    const fx = 17, fy = 18;
    px(fx, fy - 2, "#383d54"); px(fx - 1, fy - 2, "#242738"); px(fx + 1, fy - 2, "#242738");
    px(fx - 2, fy - 1, "#242738"); px(fx + 2, fy - 1, "#242738");
    px(fx - 2, fy, "#383d54"); px(fx + 2, fy, "#242738");
    px(fx - 1, fy + 1, "#242738"); px(fx + 1, fy + 1, "#242738");
    px(fx, fy + 1, "#383d54");
    const fc = f % 12 < 6;
    px(fx - 1, fy - 1, fc ? "#dce8f5" : "#8094b0");
    px(fx + 1, fy - 1, fc ? "#8094b0" : "#dce8f5");
    px(fx, fy - 1, "#ffffff");
    px(fx, fy, "#8da2bd");

    // Large spoked rear wheel (cx=8, cy=15, R=5) with crisp transparent-feel dark wheel well!
    const wx = 8, wy = 15;
    for (let y = wy - 5; y <= wy + 5; y++) {
      for (let x = wx - 5; x <= wx + 5; x++) {
        const dx = x - wx, dy = y - wy;
        const d = Math.hypot(dx, dy);
        if (d > 5.3) continue;
        if (d >= 4.0) {
          px(x, y, (-dx - dy > 0) ? "#4f5675" : "#222536");
        } else if (d >= 3.0) {
          const ang = Math.atan2(dy, dx);
          const diff = Math.abs(Math.sin((ang - ph) * 0.5));
          px(x, y, diff < 0.25 ? "#ffffff" : diff < 0.55 ? "#c8d9eb" : "#5e7291");
        } else {
          px(x, y, "#34415c");
        }
      }
    }
    // Thin crisp rotating spokes (6 radiating spokes)
    for (let s = 0; s < 6; s++) {
      const a = ph + (s / 6) * Math.PI * 2;
      for (let r = 1; r <= 3; r++) {
        const sx = Math.round(wx + Math.cos(a) * r);
        const sy = Math.round(wy + Math.sin(a) * r);
        px(sx, sy, s % 2 === 0 ? "#e6f2ff" : "#a8bdd9");
      }
    }
    // Center chrome hub
    px(wx, wy, "#ffffff");
    px(wx + 1, wy, "#a7bad4");

    // Moving rim glint spark
    const gx = Math.round(wx + Math.cos(ph - 0.8) * 3.4);
    const gy = Math.round(wy + Math.sin(ph - 0.8) * 3.4);
    dot(gx, gy, "#ffffff");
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
return med_wheelchair_blue_8bit;
}
]);
