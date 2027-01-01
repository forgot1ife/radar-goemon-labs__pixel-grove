window.pixelBatch("9201-8bit",[
function(){
const ui_zoom_reset_8bit = (() => {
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

  const pal = {
    d: "#1d4691", b: "#2f74db", l: "#6cb3ff", s: "#d6f2ff", g: "#8ed4f7",
    y: "#e8a825", Y: "#ffea78", h: "#1f2e59", w: "#ffffff", m: "#235aa6"
  };

  const base = [
    "...bbbbbb...",
    ".bblssssdbb.",
    ".blgsssssbb.",
    "bbgssssgggdb",
    "blsssssgggbb",
    "blssssggggdb",
    "bbssssggggdb",
    "bbgssgggggdb",
    ".bggggggggd.",
    ".bdggggggdd.",
    "..ddbbbbddy.",
    "...ddddddyY.",
    "..........yY",
    "...........b"
  ];

  function scene(f) {
    const t = f / N;
    const snap = Math.sin(t * Math.PI * 2);
    const lock = Math.max(0, Math.pow(Math.max(0, Math.sin((t - 0.12) * Math.PI * 2)), 4));
    const spread = snap < -0.2 ? 1 : 0;
    const bob = snap > 0.72 ? -1 : 0;
    const ox = 3, oy = 3 + bob;

    // Handle & collar
    art(ox + 10, oy + 10, [
      "yY.....",
      "hyY....",
      ".hbd...",
      "..hbl..",
      "...hbl.",
      "....hbd",
      ".....dd"
    ], pal);
    px(ox + 11, oy + 11, pal.Y);

    // Magnifier ring & glass interior
    art(ox, oy, base, pal);

    // Moving glass sheen diagonal band
    const sh = Math.floor(((f * 1.1) % 24) - 6);
    for (let j = 1; j <= 8; j++) {
      for (let i = 1; i <= 9; i++) {
        const idx = (oy + j) * S + (ox + i);
        if (g[idx] === pal.s || g[idx] === pal.g) {
          if (Math.abs((i + j) - sh) <= 0.6) px(ox + i, oy + j, pal.w);
        }
      }
    }

    // Inner 1:1 reset corner brackets snapping into place
    const bc = lock > 0.35 ? "#ffffff" : "#183673";
    const bg = lock > 0.35 ? "#7ce4ff" : "#2558ad";
    const lx = ox + 3 - spread, rx = ox + 8 + spread;
    const ty = oy + 2 - spread, by = oy + 7 + spread;
    // Top-left
    px(lx, ty, bc); px(lx + 1, ty, bc); px(lx, ty + 1, bc);
    // Top-right
    px(rx, ty, bc); px(rx - 1, ty, bc); px(rx, ty + 1, bc);
    // Bottom-left
    px(lx, by, bc); px(lx + 1, by, bc); px(lx, by - 1, bc);
    // Bottom-right
    px(rx, by, bc); px(rx - 1, by, bc); px(rx, by - 1, bc);
    // Crisp dark backing dot when bright flash peaks
    if (lock > 0.35) {
      px(ox + 5, oy + 4, bg); px(ox + 6, oy + 4, bg);
      px(ox + 5, oy + 5, bg); px(ox + 6, oy + 5, bg);
      px(ox + 4, oy + 3, pal.w);
    }

    // Small crisp glint on rim
    if (f >= 6 && f <= 13) {
      px(ox + 2, oy + 1, pal.w);
      if (f >= 8 && f <= 11) {
        px(ox + 1, oy + 1, pal.s); px(ox + 3, oy + 1, pal.s);
        px(ox + 2, oy + 2, pal.s);
      }
    }
    px(ox + 3, oy + 1, pal.w);
    px(ox + 2, oy + 2, pal.w);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return ui_zoom_reset_8bit;
},
function(){
const ui_pin_remove_8bit = (() => {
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

  const pal = {
    d: "#9c192c", r: "#de323c", p: "#ff7a75", h: "#ffd1cc",
    m: "#5e6d8c", M: "#a8bad6", w: "#ffffff",
    s: "#485166", g: "#7d8aa6", l: "#c4d0e6"
  };

  function scene(f) {
    const t = f / N;
    const bob = Math.round(Math.sin(t * Math.PI * 2) * 0.8);
    const px0 = 3, py0 = 3 + bob;

    // Steel needle pointing down-left
    px(px0 + 1, py0 + 15, pal.m);
    px(px0 + 2, py0 + 14, pal.M);
    px(px0 + 3, py0 + 13, pal.m);
    px(px0 + 3, py0 + 12, pal.w);
    px(px0 + 4, py0 + 12, pal.m);
    px(px0 + 4, py0 + 11, pal.M);
    px(px0 + 5, py0 + 11, pal.m);

    // Classic flared red thumbtack tilted at 45deg
    art(px0 + 4, py0, [
      "........hpr..",
      ".......hpprr.",
      "......hpprrrd",
      "......prrrrd.",
      ".....prrrrd..",
      "....pprrrd...",
      "...hprrrrd...",
      "..hprrrrd....",
      ".pprrrrd.....",
      ".prrrdd......",
      "..ddddd......"
    ], pal);
    px(px0 + 12, py0 + 1, pal.w);
    px(px0 + 7, py0 + 7, pal.w);

    // Diagonal cancel bar (drawn over tack with internal dark border)
    const slash = [];
    for (let i = 0; i < 16; i++) {
      slash.push([3 + i, 3 + i]);
    }
    // Dark separator outline around the gray slash so it cuts sharply over the red pin
    for (const [x, y] of slash) {
      px(x + 2, y, K); px(x + 2, y + 1, K);
      px(x - 1, y + 1, K); px(x, y + 2, K);
    }
    const shine = ((f * 0.8) % 24) - 4;
    for (let i = 0; i < 16; i++) {
      const x = 3 + i, y = 3 + i;
      const hot = Math.abs(i - shine) < 1.3;
      const warm = Math.abs(i - shine) < 2.6;
      px(x + 1, y, hot ? pal.w : warm ? pal.l : pal.l);
      px(x, y, hot ? pal.w : warm ? pal.l : pal.g);
      px(x, y + 1, hot ? pal.l : warm ? pal.g : pal.s);
      if (i > 0 && i < 15) {
        px(x + 1, y + 1, hot ? pal.w : warm ? pal.l : pal.g);
      }
    }

    // Small gleam accent oscillating between ends
    if (f >= 4 && f <= 11) {
      px(5, 2, pal.w);
      if (f >= 6 && f <= 9) { px(4, 2, pal.l); px(6, 2, pal.l); }
    }
    if (f >= 20 && f <= 27) {
      px(19, 17, pal.w);
      if (f >= 22 && f <= 25) { px(19, 16, pal.l); px(19, 18, pal.l); }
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
return ui_pin_remove_8bit;
},
function(){
const gui_auto_save_8bit = (() => {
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
    d: "#1d4691", b: "#3275db", l: "#72baff",
    m: "#899ab8", M: "#dce7f7", s: "#1f2e52",
    p: "#fff8e8", t: "#a9bdd9",
    a: "#8ce0ff", w: "#ffffff"
  };

  function scene(f) {
    const t = f / N;
    const rot = t * Math.PI * 2;
    const cx = 11.5, cy = 11.5;

    // Two orbiting curved white sync arrows cleanly outside disk
    for (let arm = 0; arm < 2; arm++) {
      const a0 = rot + arm * Math.PI;
      const span = 1.65;
      for (let k = 0; k <= 16; k++) {
        const u = k / 16;
        const a = a0 + u * span;
        const col = u > 0.35 ? pal.w : pal.a;
        px(cx + Math.cos(a) * 7.2, cy + Math.sin(a) * 7.2, col);
        if (u > 0.45) px(cx + Math.cos(a) * 7.7, cy + Math.sin(a) * 7.7, pal.w);
      }
      // Arrowhead pointing clockwise at end of arc
      const ea = a0 + span;
      const rx = Math.cos(ea), ry = Math.sin(ea);
      const tx = -ry, ty = rx;
      const hx = cx + rx * 7.45, hy = cy + ry * 7.45;
      px(hx + tx * 1.1, hy + ty * 1.1, pal.w);
      px(hx + rx * 0.9, hy + ry * 0.9, pal.w);
      px(hx - rx * 0.9, hy - ry * 0.9, pal.a);
    }

    // Compact blue floppy disk centered inside the ring
    art(8, 8, [
      "lbbbbbb.",
      "lMMMsMsb",
      "bmMMMMMb",
      "bbbbbbbb",
      "bppppppb",
      "bptttppb",
      "bpppppdb",
      "dddddddd"
    ], pal);

    // Blinking emerald save LED indicator on bottom-right
    const lp = (f % 16) / 16;
    const led = lp < 0.3 ? "#a6ffc4" : lp < 0.62 ? "#36e075" : "#1c6b3a";
    px(14, 14, lp < 0.4 ? "#ffffff" : led);
    px(14, 15, led);

    // Subtle shimmer sweeping across silver shutter
    const sx = f % 16;
    if (sx >= 1 && sx <= 5) {
      px(8 + sx, 9, pal.w);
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
return gui_auto_save_8bit;
},
function(){
const gui_fast_travel_8bit = (() => {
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

  const pal = {
    p: "#f7dea8", P: "#d9b073", o: "#a37340",
    G: "#4ea859", r: "#4d9ce6", X: "#d63242",
    d: "#1d4da3", b: "#338ef0", c: "#7ad6ff", w: "#ffffff", y: "#ffe059"
  };

  const mapRows = [
    "...PP.......PP..",
    "..pGGpPPPPppXXp.",
    ".ppGGpPppPppprp.",
    ".pGGppPppPpprrp.",
    ".ppppPPppPppprp.",
    "..ooPPPPPPppoo.."
  ];

  const wingsUp = [
    "wwc...........cww",
    "wcbcb.......bcbcw",
    ".bbcbb.....bbcbb.",
    "..dbbbb...bbbbd.."
  ];
  const wingsMid = [
    ".................",
    "wwcbb.......bbcww",
    "wcbcbcb...bcbcbcw",
    ".dbbbb.....bbbbd."
  ];
  const wingsDn = [
    ".................",
    "wwcbb.......bbcww",
    ".wcbcb.....bcbcw.",
    "..dbbb.....bbbd.."
  ];

  function scene(f) {
    const t = f / N;
    const flap = Math.sin(t * Math.PI * 2);
    const lift = Math.round(flap * 0.8);
    const wings = flap > 0.35 ? wingsUp : flap < -0.35 ? wingsDn : wingsMid;

    // Open trifold parchment map base
    art(4, 15, mapRows, pal);
    // Glowing cyan warp ring on map center
    px(11, 17, pal.c); px(12, 17, pal.c);
    px(10, 18, pal.b); px(13, 18, pal.b);
    px(11, 18, pal.w); px(12, 18, pal.w);

    // Subtle rising warp beam linking map center to floating arrow
    if (f % 12 < 8) px(11, 14, pal.c);
    if ((f + 6) % 12 < 8) px(12, 13, pal.w);

    // Flapping azure feathered wings attached to arrow shaft
    art(3, 6 + lift, wings, pal);

    // Prominent upward winged arrow
    art(8, 2 + lift, [
      "...ww...",
      "..wccw..",
      ".wcbbcw.",
      "wcbbbbcd",
      "ddwcbwdd",
      "..wcw...",
      "..wcw...",
      "..bcb...",
      "..bcb...",
      "..dcd...",
      "...d...."
    ], pal);

    // Rising golden warp particles
    const m1 = 15 - (f % 18) * 0.65;
    const m2 = 15 - ((f + 9) % 18) * 0.65;
    if (m1 > 3) px(5, m1, pal.y);
    if (m2 > 3) px(18, m2, pal.w);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_fast_travel_8bit;
},
function(){
const gui_inventory_bag_8bit = (() => {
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

  const pal = {
    d: "#4a2212", b: "#8c4a24", l: "#c77438", h: "#edb072",
    y: "#d9921e", Y: "#ffe066", k: "#251728",
    c: "#e6c78c", C: "#fff6dc",
    p: "#a81a30", r: "#f03848", P: "#ff8c96", w: "#ffffff", g: "#99d6ff"
  };

  function scene(f) {
    const t = f / N;
    const hop = Math.abs(Math.sin(t * Math.PI * 2));
    const lift = hop > 0.72 ? -2 : hop > 0.35 ? -1 : 0;
    const oy = 4 + lift;
    const sway = Math.sin(t * Math.PI * 2) > 0.35 ? 1 : 0;

    // Rolled parchment scroll peeking left
    art(3, oy + 4, [
      "CC",
      "Cc",
      "rc",
      "Cc",
      "cc"
    ], pal);

    // Top carry handle
    px(9, oy, pal.b); px(10, oy, pal.h); px(11, oy, pal.h); px(12, oy, pal.b);
    px(8, oy + 1, pal.b); px(13, oy + 1, pal.b);

    // Plump leather adventurer backpack with crisp flap, twin straps & gold buckles
    art(5, oy + 2, [
      "...hhhhhh...",
      "..hllllllb..",
      ".hllYYYYllb.",
      ".bbdlYYldbb.",
      "bdddlddldddb",
      "bllldllldllb",
      "bllldllldllb",
      "bbllYllYllbb",
      "bbddkddkddbb",
      "bllhllllhllb",
      "dbbllllllbbd",
      "ddbbbbbbbbdd",
      ".dddddddddd."
    ], pal);
    // Cute drawstring cord bow center
    px(10, oy + 4, pal.Y); px(11, oy + 4, pal.w);
    px(10 + sway, oy + 5, pal.y);

    // Vivid red glass potion bottle peeking from right side pocket
    art(16, oy + 4, [
      ".cc.",
      ".gg.",
      "gwwg",
      "grrg",
      "rPrr",
      "prrp",
      "lbbb",
      "bllb",
      "dbbd",
      ".dd."
    ], pal);
    // Potion sparkle twinkle
    const sp = f % 18;
    if (sp < 7) {
      px(18, oy + 7, pal.w);
      if (sp >= 2 && sp <= 4) {
        px(17, oy + 7, pal.P); px(19, oy + 7, pal.P);
        px(18, oy + 6, pal.P); px(18, oy + 8, pal.P);
      }
    }
    if (lift === 0) {
      px(4, oy + 13, pal.d);
      px(17, oy + 13, pal.d);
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
return gui_inventory_bag_8bit;
},
function(){
const gui_equipment_slot_8bit = (() => {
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

  const Y0 = "#995c14", Y1 = "#dba024", Y2 = "#ffd84f", Y3 = "#fff6b0";
  const V0 = "#1f2a57", V1 = "#304485";
  const B0 = "#1d4da3", B1 = "#3882e8", B2 = "#7ec4ff";
  const M0 = "#5a6c8f", M1 = "#a6bcd9", M2 = "#eaf2ff", W = "#ffffff";
  const R = "#db2d48", L = "#6e3d21";

  function scene(f) {
    const cx = 11.5, cy = 11.5;
    const sweep = ((f * 1.1) % 36) - 8;
    const isSheen = (x, y) => Math.abs((x + y * 0.85) - (sweep + 10)) < 1.15;

    // Circular gold medallion frame + indigo backdrop
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 9.4) continue;
        if (d < 7.2) {
          px(x, y, d < 4.5 ? V1 : V0);
          continue;
        }
        const lit = -dx * 0.08 - dy * 0.09;
        if (isSheen(x, y) && lit > -0.3) px(x, y, W);
        else if (lit > 0.4) px(x, y, Y3);
        else if (lit > 0.0) px(x, y, Y2);
        else if (lit > -0.4) px(x, y, Y1);
        else px(x, y, Y0);
      }
    }
    // Tiny ruby cardinal gems
    px(11, 3, R); px(12, 3, R);
    px(11, 20, R); px(12, 20, R);
    px(3, 11, R); px(20, 11, R);

    // Blue heater shield slightly left-center
    const shieldRows = [
      "..YYYYY..",
      ".YBBbBBY.",
      "YB2BYYB0Y",
      "YB2BYYB0Y",
      "YBBYYYY0Y",
      "YB1BYYB0Y",
      ".YB1YY0Y.",
      "..YBY0Y..",
      "...YYY..."
    ];
    for (let j = 0; j < shieldRows.length; j++) {
      for (let i = 0; i < shieldRows[j].length; i++) {
        const ch = shieldRows[j][i];
        if (ch === ".") continue;
        const x = 6 + i, y = 7 + j;
        if (isSheen(x, y)) { px(x, y, W); continue; }
        if (ch === "Y") px(x, y, i < 4 ? Y2 : Y1);
        else if (ch === "2") px(x, y, B2);
        else if (ch === "1" || ch === "B" || ch === "b") px(x, y, B1);
        else if (ch === "0") px(x, y, B0);
      }
    }

    // Crossed gleaming silver sword (bottom-left hilt -> top-right tip)
    for (let i = 0; i <= 10; i++) {
      const x = 8 + i, y = 15 - i;
      px(x, y, isSheen(x, y) ? W : M2);
      if (i < 10) px(x, y + 1, isSheen(x, y + 1) ? W : M1);
      if (i > 0 && i < 10) px(x - 1, y, M0);
    }
    px(18, 5, W);
    // Gold crossguard & grip
    px(7, 13, Y2); px(8, 14, Y2); px(9, 15, Y1); px(10, 16, Y1);
    px(7, 16, L); px(6, 17, L);
    px(5, 18, Y2);

    // Glint star near blade tip
    if (f >= 10 && f <= 17) {
      px(19, 4, W);
      if (f >= 12 && f <= 15) { px(18, 4, Y3); px(20, 4, Y3); px(19, 3, Y3); }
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
return gui_equipment_slot_8bit;
},
function(){
const gui_magic_book_ui_8bit = (() => {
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
    v: "#3c1a69", V: "#7236b0", l: "#a563e3",
    p: "#fff8e6", P: "#ead3ad", o: "#b8966e", i: "#7d5b96",
    y: "#cc891d", Y: "#ffda4f", w: "#ffffff",
    c: "#9beaff", r: "#db2e54"
  };

  // Solid, seamless open purple grimoire with crisp cream pages & gold clasps
  const bookRows = [
    ".pppppp..pppppp.",
    "VWiiiiPoPoiWWiWV",
    "VWpWWpPoPopWWpWV",
    "VWiWWiPoPopiWiWV",
    "VPPPPPoooPPPPPPV",
    "VVooooVVVooooVVV",
    "yVVVVVVrVVVVVVVy",
    "yyVVVVVrVVVVVVyy",
    ".yyyyyyVyyyyyyy."
  ];

  function star(cx, cy, big) {
    px(cx, cy, pal.w);
    px(cx - 1, cy, pal.Y); px(cx + 1, cy, pal.Y);
    px(cx, cy - 1, pal.Y); px(cx, cy + 1, pal.Y);
    if (big) {
      px(cx - 2, cy, pal.y); px(cx + 2, cy, pal.y);
      px(cx, cy - 2, pal.y); px(cx, cy + 2, pal.y);
      px(cx - 1, cy - 1, pal.Y); px(cx + 1, cy - 1, pal.Y);
      px(cx - 1, cy + 1, pal.Y); px(cx + 1, cy + 1, pal.Y);
    }
  }

  function scene(f) {
    const t = f / N;
    const bob = Math.round(Math.sin(t * Math.PI * 2) * 0.5);
    const by = 11 + bob;

    art(4, by, bookRows, {
      ...pal,
      W: pal.p
    });
    // Crisp dark spine line
    px(11, by + 1, pal.o); px(12, by + 1, pal.o);
    px(11, by + 2, pal.v); px(12, by + 2, pal.v);
    px(11, by + 3, pal.v); px(12, by + 3, pal.v);

    // Animated flipping page arching smoothly right -> left
    const flip = (f % 24) / 24;
    if (flip < 0.72) {
      const u = flip / 0.72;
      const fx = 15 - u * 6.5;
      const fh = Math.sin(u * Math.PI) * 2.8;
      for (let k = 0; k < 4; k++) {
        px(fx, by + 1 - fh + k, k === 0 ? pal.w : pal.p);
      }
    }

    // Floating glowing golden magic star rising above center crease
    const sy = 5 + Math.round(Math.sin(t * Math.PI * 4) * 1.0);
    star(12, sy, Math.sin(t * Math.PI * 4) > 0);

    // Rising cyan & gold magic sparkles
    const s1 = 10 - (f % 24) * 0.3;
    const s2 = 10 - ((f + 12) % 24) * 0.3;
    px(7, s1, pal.c);
    px(17, s2, pal.Y);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_magic_book_ui_8bit;
},
function(){
const gui_map_compass_8bit = (() => {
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
    p: "#f7dfb0", P: "#d9b073", o: "#a37340",
    g: "#469e54", G: "#78cf6b",
    b: "#4c96e0", B: "#9cd3ff",
    r: "#d92b3a", w: "#ffffff", m: "#5c6882",
    y: "#b87a1c", Y: "#f7c83e", h: "#fff2a3",
    d: "#e8e1d1"
  };

  const mapRows = [
    "....PP.....PPPPP",
    "..ppppP...pppppP",
    ".ppGGpPP.pppwpPP",
    ".pGGppPPpppmwppp",
    ".pppppPppprpXpPP",
    ".ppBbbPbbpppprp.",
    ".pppppPppBbbppp.",
    ".ppGgpPpppppP...",
    ".pGGppPPoPpp....",
    ".ppppPPo........",
    ".oooP..........."
  ];

  function scene(f) {
    const t = f / N;
    // Trifold parchment map filling main area
    art(2, 3, mapRows, pal);
    // Sweeping subtle sheen on map
    const sh = ((f * 0.9) % 34) - 6;
    for (let y = 3; y <= 14; y++) {
      for (let x = 3; x <= 17; x++) {
        const idx = y * S + x;
        if ((g[idx] === pal.p || g[idx] === pal.P) && Math.abs((x + y * 0.4) - sh) < 0.7) {
          px(x, y, pal.w);
        }
      }
    }
    // Landmark red X mark right
    px(13, 6, pal.r); px(15, 6, pal.r);
    px(14, 7, pal.r);
    px(13, 8, pal.r); px(15, 8, pal.r);

    // Brass pocket compass overlapping bottom-right
    const cx = 16, cy = 16;
    for (let y = cy - 5; y <= cy + 5; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 5.0) continue;
        if (d >= 3.7) {
          const lit = -(x - cx) - (y - cy);
          px(x, y, lit > 2 ? pal.h : lit > -1 ? pal.Y : pal.y);
        } else {
          px(x, y, d < 2.2 ? pal.w : pal.d);
        }
      }
    }
    // Dark outline separating compass from map
    for (let y = cy - 6; y <= cy + 6; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 4.9 && d <= 5.8) px(x, y, K);
      }
    }
    // Top bail ring on compass
    px(cx, cy - 6, pal.Y);
    px(cx - 1, cy - 6, pal.y); px(cx + 1, cy - 6, pal.Y);

    // Rotating red/slate compass needle
    const ang = -Math.PI / 3 + Math.sin(t * Math.PI * 2) * 2.2 + t * Math.PI * 2;
    const dx = Math.cos(ang), dy = Math.sin(ang);
    for (let k = 1; k <= 3; k++) {
      px(cx + dx * k, cy + dy * k, pal.r);
      px(cx - dx * k, cy - dy * k, pal.m);
    }
    px(cx, cy, pal.Y);

    // Small brass sparkle
    if (f >= 8 && f <= 14) px(12, 11, pal.w);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_map_compass_8bit;
},
function(){
const gui_daily_mission_8bit = (() => {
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
    d: "#1d4694", b: "#3375d9", l: "#72baff",
    m: "#6c7c99", M: "#cbd8ed", w: "#ffffff",
    p: "#f7f9fc", P: "#ced8e8",
    u: "#7c90b0", U: "#9fb1cc", y: "#d48c19", Y: "#ffd03d", h: "#fff5a8"
  };

  function scene(f) {
    const oy = 3 + (Math.sin(f / N * Math.PI * 2) > 0.7 ? -1 : 0);

    // Blue clipboard frame + inner cream sheet
    art(5, oy + 2, [
      "lbbbbbbbbbbbbd",
      "lbppppppppppbd",
      "lbpWWWWWWWWpbd",
      "lbppppppppppbd",
      "lbppppppppppbd",
      "lbppppppppppbd",
      "lbppppppppppbd",
      "lbppppppppppbd",
      "lbppppppppppbd",
      "lbppppppppppbd",
      "lbppppppppppbd",
      "lbPPPPPPPPPPbd",
      "ldbbbbbbbbbbdd",
      ".dddddddddddd."
    ], pal);

    // Silver metal clip clamp at top
    art(9, oy, [
      "..ww..",
      "mMMMMm",
      "mMwwMm",
      ".mmmm."
    ], pal);

    // Three star checklist rows lighting top -> bottom sequentially
    const starts = [4, 15, 26];
    for (let r = 0; r < 3; r++) {
      const sy = oy + 5 + r * 3;
      const age = (f - starts[r] + N) % N;
      const lit = age < 33;
      const pop = age < 5;
      const col = pop ? pal.w : lit ? pal.Y : pal.u;
      const rim = pop ? pal.h : lit ? pal.y : pal.u;
      px(9, sy, pop ? pal.w : lit ? pal.h : pal.U);
      px(8, sy, col); px(10, sy, col);
      px(9, sy - 1, rim); px(9, sy + 1, rim);
      // Task progress bar
      const barCol = pop ? pal.Y : lit ? pal.b : pal.U;
      for (let i = 0; i < 4; i++) {
        px(12 + i, sy, i === 0 && lit ? pal.l : barCol);
      }
      if (pop && age >= 1 && age <= 3) {
        px(16, sy - 1, pal.h);
      }
    }
    // Folded dog-ear corner
    px(16, oy + 12, pal.P);
    px(15, oy + 13, pal.P);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_daily_mission_8bit;
},
function(){
const gui_event_banner_8bit = (() => {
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

  const pal = {
    d: "#96182c", r: "#e0323f", p: "#ff786e",
    w: "#ffffff", s: "#cbd6ea", m: "#7e8eab",
    h: "#3b4c73", H: "#687da8",
    y: "#f5bc2c", Y: "#fff29e",
    c: "#38b6ff", P: "#ff66a6", g: "#4be08a"
  };

  function scene(f) {
    const t = f / N;
    const kick = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2)), 2);
    const ox = kick > 0.55 ? 1 : 0;
    const oy = kick > 0.55 ? -1 : 0;

    // Classic flared red megaphone with crisp white/silver bell facing upper-right
    art(3 + ox, 7 + oy, [
      "......ww....",
      ".....wmmw...",
      "....wpmsmw..",
      "...wpprmsmw.",
      "..ppprrrsmw.",
      ".pprrrrrrmw.",
      "mprrrrrrrmw.",
      "mrrrrrrrdd..",
      ".dddhhdd....",
      "...hhH......",
      "....hhH.....",
      ".....hh....."
    ], pal);
    // Crisp gloss highlight on cone
    px(7 + ox, 9 + oy, pal.w);
    px(6 + ox, 10 + oy, pal.w);

    // Golden star blasting cleanly out of the bell
    const su = (t + 0.08) % 1;
    const sx = 15 + su * 4.5;
    const sy = 7 - su * 3.5 + su * su * 1.4;
    px(sx, sy, pal.w);
    if (su < 0.88) {
      px(sx - 1, sy, pal.y); px(sx + 1, sy, pal.y);
      px(sx, sy - 1, pal.Y); px(sx, sy + 1, pal.y);
    }

    // Colorful tumbling confetti pieces spaced cleanly outside bell
    const bits = [
      [0.0, 0.85, -0.45, pal.c],
      [0.24, 0.92, -0.05, pal.P],
      [0.50, 0.55, -0.92, pal.g],
      [0.76, 0.82, -0.68, pal.y]
    ];
    for (let i = 0; i < bits.length; i++) {
      const [ph, vx, vy, col] = bits[i];
      const u = (t + ph) % 1;
      const bx = 14 + vx * (2.5 + u * 5.2);
      const by = 8 + vy * (1.8 + u * 4.5) + u * u * 2.0;
      px(bx, by, col);
      px(bx + 1, by, u < 0.5 ? col : pal.w);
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
return gui_event_banner_8bit;
}
]);
