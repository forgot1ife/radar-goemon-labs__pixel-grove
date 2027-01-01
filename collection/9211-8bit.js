window.pixelBatch("9211-8bit",[
function(){
const gui_ranking_podium_8bit = (() => {
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    g: "#a86c16", G: "#e0a524", y: "#ffda4f", Y: "#fff5a8",
    s: "#5c6f8c", S: "#9cb0cc", c: "#d8e4f5", w: "#ffffff",
    b: "#6e3418", B: "#bd6630", o: "#edb07a",
    r: "#e0324f", e: "#45d988", u: "#4aa6ff"
  };

  function scene(f) {
    const t = f / N;
    const bob = Math.sin(t * Math.PI * 2) > 0.35 ? 0 : 1;
    const crownY = 3 + bob;

    // Floating royal golden crown centered above 1st tier
    art(8, crownY, [
      "Y..w..Y",
      "yY.y.Yy",
      "yyYyYyy",
      "GrGeGuG",
      "ggggggg"
    ], pal);

    // Center gold 1st tier
    art(9, 10, [
      "YYYYYY",
      "yyGGyg",
      "yGYYGg",
      "yYYYYg",
      "yGYYGg",
      "yGGGGg",
      "yGGGGg",
      "yGGGGg",
      "gggggg"
    ], pal);
    // Left silver 2nd tier
    art(4, 13, [
      "ccccc",
      "cSSSs",
      "cwsAs".replace("A", "w"),
      "cwsAs".replace("A", "w"),
      "cSSSs",
      "sssss"
    ], pal);
    // Right bronze 3rd tier
    art(15, 15, [
      "ooooo",
      "oBBBb",
      "oBwBb",
      "bbbbb"
    ], pal);
    // Unified bottom plinth
    for (let x = 3; x <= 20; x++) {
      px(x, 19, pal.S);
      px(x, 20, pal.s);
    }

    // Diagonal metallic shimmer sweeping left -> right
    const sh = Math.floor((f * 0.9) % 34) - 4;
    for (let y = 10; y <= 18; y++) {
      for (let x = 4; x <= 19; x++) {
        if (g[y * S + x] && Math.abs((x + (y - 10) * 0.5) - sh) < 0.65) {
          px(x, y, pal.w);
        }
      }
    }

    // Crown side sparkles
    if (f % 18 < 7) px(6, crownY + 1, pal.w);
    if ((f + 9) % 18 < 7) px(17, crownY + 1, pal.Y);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_ranking_podium_8bit;
},
function(){
const gui_gacha_ticket_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x < S - 3 && y < S - 3) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const Y0 = "#8c5212", Y1 = "#dba024", Y2 = "#ffda4f", Y3 = "#fff6b0";
  const V0 = "#2a1252", V1 = "#4c228a", V2 = "#7030ab", M0 = "#b83e9e", W = "#ffffff";

  function scene(f) {
    const t = f / N;
    const cx = 11.5;
    const cy = 11.5 + Math.sin(t * Math.PI * 2) * 0.6;
    const ang = -0.34 + Math.sin(t * Math.PI * 2 - 0.5) * 0.06;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const hw = 7.5, hh = 4.5;
    const shineU = ((f * 0.8) % 26) - 13;

    // Subtle 3D thickness edge below ticket
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const dx = x - cx, dy = y - (cy + 1.0);
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > hw || Math.abs(v) > hh) continue;
        if (Math.hypot(Math.abs(u) - hw, v) < 1.6) continue;
        px(x, y, Y0);
      }
    }

    // Tilted golden-bordered royal purple summon ticket
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > hw || Math.abs(v) > hh) continue;
        if (Math.hypot(Math.abs(u) - hw, v) < 1.6) continue;

        const sd = Math.abs((u + v * 0.6) - shineU);
        const hot = sd < 0.7;
        const soft = sd < 1.45;
        const border = Math.abs(u) > hw - 1.25 || Math.abs(v) > hh - 1.15;
        if (border) {
          if (hot) px(x, y, W);
          else if (soft) px(x, y, Y3);
          else px(x, y, -u - v > 1.5 ? Y3 : -u - v > -2 ? Y2 : Y1);
          continue;
        }
        // Dashed perforation divider on right stub
        if (Math.abs(u - 3.6) < 0.5) {
          px(x, y, ((Math.floor(v + 6)) & 1) ? Y2 : V0);
          continue;
        }
        // Center crisp 4-point golden star emblem (always legible over purple)
        const sx = u + 1.2, sy = v;
        if ((Math.abs(sx) < 0.75 && Math.abs(sy) < 2.7) ||
            (Math.abs(sy) < 0.75 && Math.abs(sx) < 2.7)) {
          px(x, y, Math.abs(sx) + Math.abs(sy) < 1.0 ? W : Y2);
          continue;
        }
        if (Math.abs(sx) < 1.35 && Math.abs(sy) < 1.35) {
          px(x, y, Y3);
          continue;
        }
        if (hot) { px(x, y, Y3); continue; }
        if (soft) { px(x, y, M0); continue; }
        if (u > 4.6 && Math.abs(u - 5.4) + Math.abs(v) < 1.1) {
          px(x, y, Y3);
          continue;
        }
        const grad = -u * 0.05 - v * 0.14;
        px(x, y, grad > 0.35 ? V2 : grad > -0.15 ? V1 : V0);
      }
    }

    // Subtle corner gleams
    if (f >= 6 && f <= 16) px(5, 6, W);
    if (f >= 28 && f <= 38) px(18, 17, Y3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_gacha_ticket_8bit;
},
function(){
const gui_stamina_bolt_8bit = (() => {
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const D0 = "#1a2645", D1 = "#294070", D2 = "#395994";
  const T1 = "#3eb3cf", T2 = "#82ecff";
  const M0 = "#505f7d", M1 = "#9ab0cf", M2 = "#e4edf8";
  const O1 = "#d95b14", O2 = "#ff9c1e", Y1 = "#ffdc36", Y2 = "#fff8b0", W = "#ffffff";

  function scene(f) {
    const t = f / N;
    const cx = 11.5, cy = 11.5;
    const wave = (f % 18) / 18;
    const surge = Math.abs(Math.sin(t * Math.PI * 4));
    const rPulse = 8.4 + (surge > 0.72 ? 0.5 : 0);

    // Circular energy gauge casing + expanding cyan inner halo
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > rPulse) continue;
        if (d < 6.4) {
          const halo = 2.0 + wave * 4.5;
          if (Math.abs(d - halo) < 0.8) px(x, y, wave < 0.5 ? T2 : T1);
          else if (d < 3.6 + surge) px(x, y, D2);
          else if (d < 5.0) px(x, y, D1);
          else px(x, y, D0);
          continue;
        }
        if (d < 7.2) {
          px(x, y, surge > 0.55 ? T2 : T1);
          continue;
        }
        const lit = -dx - dy;
        px(x, y, lit > 3 ? M2 : lit > -3 ? M1 : M0);
      }
    }
    // 4 gold rivets
    px(11, 3, Y1); px(12, 3, Y2);
    px(11, 20, O2); px(12, 20, O1);
    px(3, 11, Y1); px(20, 11, O2);

    // Crisp jagged lightning bolt slightly popping out top & bottom
    const shift = surge > 0.82 ? (f & 1 ? 1 : 0) : 0;
    const boltPal = {
      W: W,
      h: surge > 0.55 ? W : Y2,
      y: surge > 0.65 ? Y2 : Y1,
      o: O2,
      O: O1
    };
    art(8 + shift, 2, [
      "....h.",
      "...hW.",
      "..hWy.",
      ".hWyy.",
      "hWyyy.",
      "yyWWy.",
      "..hWWy",
      "...yWo",
      "...yoo",
      "..yoo.",
      "..yoO.",
      ".yooO.",
      ".yOO..",
      ".OO..."
    ], boltPal);
    // Right peak tooth of bolt
    art(12 + shift, 7, [
      "yy..",
      "Wyy.",
      "yyo.",
      "ooO.",
      "O..."
    ], boltPal);

    // Crackling mini cyan arcs around bolt
    const sp = f % 12;
    if (sp < 4) {
      px(5, 7, T2); px(6, 6, W);
    } else if (sp >= 6 && sp < 10) {
      px(17, 15, T2); px(18, 16, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_stamina_bolt_8bit;
},
function(){
const gui_friend_heart_8bit = (() => {
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const Y0 = "#b07117", Y1 = "#f0be30", Y2 = "#fff3a3", W = "#ffffff";
  const pPal = { d: "#c92b60", m: "#ff6292", l: "#ffb0ca", w: W };
  const rPal = { d: "#a81834", m: "#eb314f", l: "#ff7e94", w: W };

  const smallHeart = [
    ".ll.mm.",
    "lwmmmm.",
    "mmmmmd.",
    ".mmmdd.",
    "..mdd..",
    "...d..."
  ];
  const bigHeart = [
    ".lll..mmm.",
    "lwlmmmmmm.",
    "mmmmmmmmmd",
    "mmmmmmmmdd",
    ".mmmmmmdd.",
    "..mmmmdd..",
    "...mmdd...",
    "....dd...."
  ];

  function scene(f) {
    const t = f / N;
    const cx = 11.5, cy = 11.5;

    // Warm golden circular halo ring behind both hearts
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d < 7.2 || d > 9.0) continue;
        const ang = Math.atan2(dy, dx) + t * Math.PI * 2;
        const glow = Math.sin(ang * 2);
        px(x, y, glow > 0.45 ? Y2 : glow > -0.35 ? Y1 : Y0);
      }
    }

    // Alternating bouncy hops for left pink & right red hearts
    const bL = Math.max(0, Math.sin(t * Math.PI * 2));
    const bR = Math.max(0, Math.sin((t + 0.5) * Math.PI * 2));
    const dyL = bL > 0.65 ? -2 : bL > 0.25 ? -1 : 0;
    const dyR = bR > 0.65 ? -2 : bR > 0.25 ? -1 : 0;

    // Small nestled pink heart (left-lower)
    art(4, 11 + dyL, smallHeart, pPal);

    // Dark separator around overlapping hero red heart
    const rx = 10, ry = 8 + dyR;
    for (let j = 0; j < bigHeart.length; j++) {
      for (let i = 0; i < bigHeart[j].length; i++) {
        if (bigHeart[j][i] !== ".") {
          px(rx + i - 1, ry + j, K);
          px(rx + i, ry + j + 1, K);
        }
      }
    }
    art(rx, ry, bigHeart, rPal);

    // Twinkling sparkle above whichever heart peaks
    if (bL > 0.6) px(6, 7, W);
    if (bR > 0.6) px(17, 4, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_friend_heart_8bit;
},
function(){
const gui_craft_hammer_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const Y0 = "#965d14", Y1 = "#dba225", Y2 = "#ffda54", Y3 = "#fff5ad";
  const D0 = "#1f2940", D1 = "#334466";
  const S0 = "#5a6c8c", S1 = "#9db0cf", S2 = "#e4edf8", W = "#ffffff";
  const H0 = "#66341a", H1 = "#ba6e38", H2 = "#e6a366";

  function scene(f) {
    const t = f / N;
    const cx = 11.5, cy = 11.5;
    const rot = t * (Math.PI / 4);
    const sheen = ((f * 1.0) % 34) - 6;
    const isSheen = (x, y) => Math.abs((x + y * 0.7) - (sheen + 8)) < 0.9;

    // Rotating 8-tooth brass gear frame
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d < 5.8) {
          px(x, y, d < 3.6 ? D1 : D0);
          continue;
        }
        const a = Math.atan2(dy, dx) - rot;
        const tooth = Math.cos(a * 8);
        const outer = tooth > 0.25 ? 9.4 : 7.6;
        if (d > outer) continue;
        const lit = -dx - dy;
        px(x, y, lit > 4 ? Y3 : lit > -1 ? Y2 : lit > -6 ? Y1 : Y0);
      }
    }

    // Steel wrench spanner (upper-left U-jaw -> lower-right jaw)
    for (let i = 0; i <= 10; i++) {
      const x = 6 + i, y = 6 + i;
      px(x, y, isSheen(x, y) ? W : S2);
      px(x + 1, y, isSheen(x + 1, y) ? W : S1);
      px(x, y + 1, S0);
    }
    // Crisp open U-jaw top-left
    px(4, 7, S2); px(5, 8, S1); px(6, 7, S0);
    px(7, 4, S2); px(8, 5, S0); px(7, 6, S1);
    px(5, 5, D0); // notch cutout
    // Bottom-right wrench collar
    px(16, 17, S0); px(17, 16, S1); px(18, 17, S0); px(17, 18, S0);

    // Crossed wooden handle hammer (bottom-left -> top-right)
    for (let i = 0; i <= 8; i++) {
      const x = 6 + i, y = 17 - i;
      px(x, y, H2);
      px(x + 1, y, H1);
      px(x + 1, y + 1, H0);
    }
    // Chunky iron hammer head centered cleanly on handle top-right
    const hx = 12, hy = 6;
    const head = [
      [1, 0], [2, 0],
      [0, 1], [1, 1], [2, 1], [3, 1],
      [1, 2], [2, 2], [3, 2], [4, 2],
      [2, 3], [3, 3], [4, 3],
      [3, 4]
    ];
    for (const [ox, oy] of head) {
      const x = hx + ox, y = hy + oy;
      px(x, y, isSheen(x, y) ? W : oy <= 1 ? S2 : ox >= 3 ? S0 : S1);
    }
    if (f >= 12 && f <= 18) px(18, 5, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_craft_hammer_8bit;
},
function(){
const gui_sound_bgm_8bit = (() => {
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const B0 = "#1c2854", B1 = "#2d4585", B2 = "#4c72bf";
  const M0 = "#4d6185", M1 = "#9ab0d4", M2 = "#e6eefc";
  const A0 = "#1d8cc9", A1 = "#42cbf2", A2 = "#9eeeff", W = "#ffffff";

  function scene(f) {
    const t = f / N;
    const cx = 11.5, cy = 11.5;
    const beat = Math.abs(Math.sin(t * Math.PI * 2));
    const lift = beat > 0.68 ? -1 : 0;

    // Circular glossy button badge
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 9.3) continue;
        if (d < 7.5) {
          if (dy < -2.6 && d > 4.2 && d < 6.4 && Math.abs(dx) < 4.5) px(x, y, B2);
          else px(x, y, dy < 1.5 ? B1 : B0);
          continue;
        }
        const lit = -dx - dy;
        px(x, y, lit > 3 ? M2 : lit > -3 ? M1 : M0);
      }
    }

    // Curved pulsing soundwave arcs inside button rim
    const w1 = (f % 18) / 18;
    const col1 = w1 < 0.4 ? W : w1 < 0.72 ? A2 : A1;
    const wx = w1 < 0.5 ? 0 : 1;
    px(6 - wx, 9, col1); px(5 - wx, 11, col1); px(6 - wx, 13, col1);
    px(17 + wx, 9, col1); px(18 + wx, 11, col1); px(17 + wx, 13, col1);

    // Beamed eighth note bouncing inside button with rounder heads
    art(8, 7 + lift, [
      "..wwAA",
      ".AA11A",
      ".11..1",
      ".11..1",
      ".11..1",
      "w11.w1",
      "110.10",
      ".0..0."
    ], { w: W, A: A2, 1: A1, 0: A0 });
    px(9, 13 + lift, A2);
    px(13, 12 + lift, A2);

    // Rim highlight glint
    px(7, 4, W); px(8, 4, M2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_sound_bgm_8bit;
},
function(){
const fx_water_splash_8bit = (() => {
  const S = 24, N = 36;
  const K = "#1c2440";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const W0 = "#1a5c9e", W1 = "#2e96de", W2 = "#70d4fc", W3 = "#c9f3ff", W = "#ffffff";

  function scene(f) {
    const t = f / N;
    const wave = Math.sin(t * Math.PI * 2);
    const cx = 11.5, by = 16;

    // Oval water ripple pool base
    const exp = 1.0 + wave * 0.05;
    for (let y = by - 3; y <= by + 4; y++) {
      for (let x = 3; x <= 20; x++) {
        const u = (x - cx) / (7.8 * exp);
        const v = (y - (by + 0.5)) / 3.0;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        if (d > 0.68) px(x, y, v < 0 ? W2 : W0);
        else if (d > 0.36) px(x, y, v > 0.2 ? W3 : W1);
        else px(x, y, W2);
      }
    }

    // 5 dynamic curling splash plumes forming a vivid water crown
    const plumes = [
      [-6.5, 5.2 + wave * 1.1, -8.0],
      [-3.5, 7.6 - wave * 0.9, -4.5],
      [0.0, 6.2 + wave * 0.8, 0.0],
      [3.5, 7.8 - wave * 1.0, 4.5],
      [6.5, 5.5 + wave * 0.9, 8.0]
    ];
    for (const [bxOff, h, txOff] of plumes) {
      const steps = 10;
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const sx = cx + bxOff * (1 - u) + txOff * u;
        const sy = by - h * u;
        const col = u > 0.82 ? W : u > 0.55 ? W3 : u > 0.28 ? W2 : W1;
        px(sx, sy, col);
        if (u < 0.72) px(sx + (bxOff < 0 ? 1 : -1), sy, u > 0.4 ? W2 : W1);
      }
      px(cx + txOff, by - h, W);
    }

    // Front bright white curling foam rim
    for (let x = 5; x <= 18; x++) {
      const arc = Math.round(Math.sin((x - 5) / 13 * Math.PI) * 1.6);
      px(x, by + 1 + arc, (x + Math.floor(f / 3)) % 3 === 0 ? W : W3);
    }

    // Staggered arcing flying water droplets
    const drops = [
      [0.0, -7.8, -5.0],
      [0.22, -4.0, -9.2],
      [0.45, 0.4, -10.5],
      [0.66, 4.6, -9.0],
      [0.84, 7.8, -5.2]
    ];
    for (const [ph, dx, dy] of drops) {
      const u = (t + ph) % 1;
      const sx = cx + dx * (0.65 + u * 0.42);
      const sy = by - 2 + dy * Math.sin(u * Math.PI) * 1.05;
      if (sy >= 2 && sy <= 19) {
        px(sx, sy, W);
        if (u < 0.78) px(sx, sy + 1, W2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_water_splash_8bit;
},
function(){
const fx_leaf_burst_8bit = (() => {
  const S = 24, N = 48;
  const K = "#1d2b22";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const G0 = "#1f6b34", G1 = "#42ad42", G2 = "#8ae04f", G3 = "#d6ff99";
  const W0 = "#96dba9", W = "#ffffff", Y = "#fff075";

  function drawLeaf(cx, cy, ang, light) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pts = [
      [-2, 0, light ? G1 : G0],
      [-1, -1, light ? G3 : G2],
      [-1, 0, light ? G2 : G1],
      [-1, 1, light ? G1 : G0],
      [0, -1, light ? G3 : G2],
      [0, 0, light ? G3 : G2],
      [0, 1, light ? G2 : G1],
      [1, 0, light ? G2 : G1],
      [2, 0, light ? G3 : G2]
    ];
    for (const [lx, ly, c] of pts) {
      px(cx + lx * ca - ly * sa, cy + lx * sa + ly * ca, c);
    }
  }

  function scene(f) {
    const t = f / N;
    const cx = 11.5, cy = 11.5;

    // Swirling wind vortex arcs
    for (let arm = 0; arm < 2; arm++) {
      const a0 = arm * Math.PI + t * Math.PI * 2;
      for (let i = 0; i < 16; i++) {
        const u = i / 15;
        const a = a0 + u * 2.5;
        const r = 1.6 + u * 6.4;
        px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, u > 0.25 && u < 0.78 ? W : W0);
      }
    }

    // 6 orbiting tumbling emerald & lime leaves
    const leaves = [
      [0.0, 6.8, 0],
      [0.17, 5.2, 1],
      [0.34, 7.1, 0],
      [0.50, 5.6, 1],
      [0.67, 6.9, 0],
      [0.84, 5.0, 1]
    ];
    for (let i = 0; i < leaves.length; i++) {
      const [ph, rad, tone] = leaves[i];
      const a = (t + ph) * Math.PI * 2;
      const r = rad + Math.sin(a * 2) * 0.7;
      drawLeaf(cx + Math.cos(a) * r, cy + Math.sin(a) * r, a + i * 1.1, tone === 1);
    }

    // Center swirling leaf cluster core
    drawLeaf(cx - 1, cy, t * Math.PI * 2, true);
    drawLeaf(cx + 1, cy, t * Math.PI * 2 + Math.PI, false);

    // Floating pollen sparkles
    const pa = t * Math.PI * 2;
    px(cx + Math.cos(pa + 0.6) * 8.2, cy + Math.sin(pa + 0.6) * 8.2, Y);
    px(cx + Math.cos(pa + 3.7) * 7.6, cy + Math.sin(pa + 3.7) * 7.6, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_leaf_burst_8bit;
},
function(){
const fx_heart_pop_8bit = (() => {
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const rPal = { d: "#a81834", m: "#e8304d", l: "#ff7891", w: "#ffffff" };
  const pPal = { d: "#cc2d64", m: "#ff6699", l: "#ffc2d6", w: "#ffffff" };

  const mini = [
    "l.m",
    "mmm",
    ".d."
  ];
  const heroSm = [
    ".ll.mm.",
    "lwlmmmm",
    "mmmmmm.",
    ".mmmmd.",
    "..mmd..",
    "...d..."
  ];
  const heroLg = [
    ".ll..mm.",
    "lwlmmmmm",
    "mmmmmmmd",
    "mmmmmmdd",
    ".mmmmdd.",
    "..mmdd..",
    "...dd..."
  ];

  function scene(f) {
    const t = f / N;
    const cx = 11.5, cy = 11.5;

    // Radial crisp burst rays behind hearts
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.15;
      const ph = (t * 2 + k * 0.13) % 1;
      const r0 = 4.6 + ph * 2.5;
      const r1 = r0 + 1.4;
      const col = ph < 0.45 ? "#ffffff" : "#ff9ec0";
      px(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, col);
      px(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, col);
    }

    // 6 smaller red & pink hearts bursting radially outward
    const sat = [
      [-0.82, -0.68, 0.0, rPal],
      [0.82, -0.65, 0.25, pPal],
      [-0.95, 0.22, 0.50, pPal],
      [0.95, 0.28, 0.15, rPal],
      [-0.60, 0.85, 0.72, rPal],
      [0.60, 0.84, 0.38, pPal]
    ];
    for (const [dx, dy, ph, pal] of sat) {
      const u = (t + ph) % 1;
      const dist = 5.6 + Math.sin(u * Math.PI) * 2.4;
      const hx = Math.round(cx + dx * dist - 1);
      const hy = Math.round(cy + dy * dist - 1);
      art(hx, hy, mini, pal);
    }

    // Center pulsing crimson hero heart
    const pulse = Math.pow(Math.abs(Math.sin(t * Math.PI * 2)), 1.4);
    const hero = pulse > 0.52 ? heroLg : heroSm;
    const ox = pulse > 0.52 ? 8 : 8;
    const oy = pulse > 0.52 ? 8 : 9;
    // Slight dark gap separating hero heart from rays
    for (let j = 0; j < hero.length; j++) {
      for (let i = 0; i < hero[j].length; i++) {
        if (hero[j][i] !== ".") {
          px(ox + i, oy + j - 1, K);
          px(ox + i, oy + j + 1, K);
        }
      }
    }
    art(ox, oy, hero, rPal);

    // Golden-white pop sparkles
    const sp = f % 12;
    if (sp < 6) {
      px(11, 3, "#fff5a8");
      px(11, 19, "#ffffff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_heart_pop_8bit;
},
function(){
const fx_anger_mark_8bit = (() => {
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const R0 = "#a3182b", R1 = "#e62e36", R2 = "#ff685c", R3 = "#ffbbb0", W = "#ffffff";
  const Y0 = "#ffd047", Y1 = "#fff5a8";

  // Double-throb heartbeat scale table ("ぴくっ・ぴくっ")
  const pulses = [
    0, 0, 0, 1, 0, 0, 0, 0,
    0, 1, 2, 2, 1, 0, 0, 0,
    0, 0, 0, 0, 0, 1, 0, 0,
    0, 0, 0, 1, 2, 2, 1, 0,
    0, 0, 0, 0
  ];

  function drawArm(cx, cy, sx, sy, gap, len, hot) {
    // Inner elbow curve
    const ex = cx + sx * (gap + 1);
    const ey = cy + sy * (gap + 1);
    // Horizontal prong
    for (let i = 0; i <= len; i++) {
      const x = ex + sx * i;
      const y = cy + sy * gap;
      const hi = hot && i <= 1 ? W : i < len ? R2 : R1;
      px(x, y, hi);
      px(x, y + sy, R1);
      if (i === 0) px(x, y - sy, R0);
    }
    // Vertical prong
    for (let j = 0; j <= len; j++) {
      const x = cx + sx * gap;
      const y = ey + sy * j;
      const hi = hot && j <= 1 ? W : j < len ? R2 : R1;
      px(x, y, hi);
      px(x + sx, y, R1);
      if (j === 0) px(x - sx, y, R0);
    }
    // Plump corner elbow highlight
    px(cx + sx * gap, cy + sy * gap, hot ? W : R3);
    px(cx + sx * (gap + 1), cy + sy * (gap + 1), R0);
    px(cx + sx * gap, cy + sy * (gap + 1), R2);
    px(cx + sx * (gap + 1), cy + sy * gap, R2);
  }

  function scene(f) {
    const p = pulses[f];
    const hot = p >= 2;
    const jx = hot ? (f & 1 ? 1 : 0) : 0;
    const cx = 11.5 + jx, cy = 11.5;
    const gap = p === 0 ? 1.5 : 2.5;
    const len = p === 0 ? 4 : p === 1 ? 4 : 5;

    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      drawArm(cx, cy, sx, sy, gap, len, hot);
    }

    // Fiery stress ticks popping outward on peak throbs
    if (p >= 1) {
      const d = p === 2 ? 8 : 7;
      const col = hot ? Y1 : Y0;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        px(cx + sx * d * 0.72, cy + sy * d * 0.72, col);
      }
      if (hot) {
        px(cx, cy - 3, Y1); px(cx, cy + 3, Y1);
        px(cx - 3, cy, Y1); px(cx + 3, cy, Y1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_anger_mark_8bit;
}
]);
