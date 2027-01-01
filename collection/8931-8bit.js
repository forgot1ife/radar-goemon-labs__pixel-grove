window.pixelBatch("8931-8bit",[
function(){
const bld_stone_tower_8bit = (() => {
  // 石の見張り塔　12fps・24コマ
  const S = 24, N = 24;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    L: "#b8c0d4", M: "#8a94aa", D: "#5b647a", d: "#3c4254",
    H: "#6ea4f5", B: "#3a72c9", b: "#224a94",
    T: "#864c28", t: "#542c16", G: "#56bd44", g: "#2e8436",
    P: "#d8dce8"
  };

  const tower = [
    ".....P......",
    "....HHH.....",
    "...HHBbb....",
    "..HHBBbbb...",
    ".HHBBBBbbb..",
    ".MB.MB.MD...",
    ".LMMMMMMMD..",
    "..LMMMDMM...",
    "..LMdMMLD...",
    "..LMMMLMD...",
    "..LLMdMMD...",
    "..LMMMLMD...",
    "..LMMTTMD...",
    ".gLLMTtMDGg.",
    ".ggLMTtMDgg."
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    stamp(6, 6, tower);

    // 頂上の赤い旗が風にはためく
    px(11, 5, "#d8dce8");
    px(11, 4, "#d8dce8");
    px(11, 3, "#ffe068");
    for (let i = 0; i < 6; i++) {
      const wy = Math.round(Math.sin(ph - i * 0.9) * (i < 2 ? 0.35 : 0.75));
      const x = 12 + i;
      const y = 3 + wy;
      px(x, y, i < 3 ? "#ff5c4c" : "#d82424");
      if (i < 4) px(x, y + 1, i === 0 ? "#e63028" : "#a81820");
    }

    // 屋根の青瓦きらめき
    if (f % 12 < 4) px(10, 8, "#a8d8ff");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return bld_stone_tower_8bit;
},
function(){
const bld_clock_house_8bit = (() => {
  // 小さな時計店　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    H: "#c4624c", R: "#8f4238", r: "#5e2824",
    T: "#6c3c22", W: "#fff0d6", w: "#dfc096",
    G: "#e8b030", g: "#b87c18", F: "#fffaf2",
    D: "#7d4626", d: "#4e2814", Y: "#ffe060",
    B: "#2d3a5c", b: "#1d263e", L: "#d89c4c",
    s: "#50b844", p: "#2c8034"
  };

  const shop = [
    ".......LL.......",
    "......HRrH......",
    "....HHRGGrrH....",
    "...HRGGFFGGrr...",
    "..HRGGFFFFGGrr..",
    ".HRrTGFFFFGTrrH.",
    "HRrWTGFFFFGTWrr.",
    "RrWWTGGFFGGTWrr.",
    ".TTTTTTGGTTTTTT.",
    ".TWDDdTTWBBBBBT.",
    ".TWDDdTTWBbbbBT.",
    ".TWDYdTTWBbbbBT.",
    ".TWDDdTTWBbbbBT.",
    "pSTDDDTTWBBBBBTp",
    "ppTTTTTTTTTTTTpp"
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
    stamp(4, 5, shop);

    // 大きな丸時計の針がカチコチ進む
    const cx = 12, cy = 10;
    px(cx, cy, "#24192a");
    const tick = Math.floor(f / 6) % 8;
    const dirs = [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
    const [dx, dy] = dirs[tick];
    px(cx + dx, cy + dy, "#24192a");
    px(cx + (tick % 4 === 0 ? 1 : -1), cy - (tick % 4 === 0 ? 0 : 0), "#d83030");

    // 振り子が左右に揺れる
    const sw = Math.round(Math.sin((f / N) * Math.PI * 4) * 1.2);
    const px0 = 15;
    px(px0, 14, "#b87c18");
    px(px0 + Math.round(sw * 0.5), 15, "#e8b030");
    px(px0 + sw, 16, "#ffe060");
    px(px0 + sw, 17, "#e8b030");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return bld_clock_house_8bit;
},
function(){
const bld_log_cabin_8bit = (() => {
  // 森のログハウス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    L: "#76d67a", G: "#3ca65a", g: "#267442",
    H: "#c47a42", M: "#98562c", D: "#64341a",
    Y: "#ffd858", y: "#fff5b2", C: "#9aa2b6", c: "#606a80",
    P: "#4c2814", S: "#56bd44", s: "#2c8236"
  };

  const cabin = [
    "............Cc..",
    "......GG....Cc..",
    "....LLGGgg..cc..",
    "...LLGGGGgg.cC..",
    "..LLGGDDGGggcC..",
    ".LLGGDMMDGggcc..",
    "LLGGDMMMMDGgg...",
    "ggGDMMMMMMDGgg..",
    ".HMDMMMMMMDMH...",
    ".MDDMPPPDYYDM...",
    ".HMDDPPPDyyDH...",
    ".MDDDPPPDYYDM...",
    "sSMDDPPPDMMMSs..",
    "ssDDDDDDDDDDss.."
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function smoke(sx, sy, f, seed) {
    const p = ((f + seed * 16) % N) / N;
    const x = sx + Math.sin(p * Math.PI * 2 + seed) * 1.1 + p * 1.8;
    const y = sy - p * 3.8;
    px(x, y, p < 0.55 ? "#f6f9fc" : "#d6deec");
    if (p < 0.7) px(x + 1, y, "#dfe6f2");
  }

  function scene(f) {
    smoke(16, 6, f, 0);
    smoke(16, 6, f, 1);
    smoke(16, 6, f, 2);

    stamp(4, 7, cabin);

    // 窓の中の暖炉のほのかな揺らめき
    const warm = Math.sin((f / N) * Math.PI * 4) > 0;
    px(13, 17, warm ? "#fff5b2" : "#ffd858");
    px(14, 17, warm ? "#ffd858" : "#ffba38");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return bld_log_cabin_8bit;
},
function(){
const bld_flower_shop_8bit = (() => {
  // 街の花屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const pal = {
    L: "#8ae0b2", G: "#52ba8c", g: "#348d68",
    W: "#f8fff8", C: "#f8f4e8", c: "#d8d0bc",
    B: "#8cd8f5", b: "#4ea8d4",
    T: "#a46032", t: "#6d3b1a",
    f: "#38a444", R: "#f03854", Y: "#ffd834", P: "#ff72b8"
  };

  const shop = [
    "..LLLLLLLLLL..",
    ".GGGGGGGGGGGG.",
    ".gGgGgGgGgGgG.",
    "GWWGGWWGGWWGGW",
    "GWWGGWWGGWWGGW",
    "gWWggWWggWWggW",
    ".CCBBbBBCCbBBC",
    ".CCBBbBBCCBBbC",
    ".CCbbbbbCCbBbC",
    ".CRfYfPfCCbBbC",
    ".CffffffCCbBbC",
    ".CTTTTTTCCbBbC",
    ".cttttttcCCCCc"
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    stamp(5, 8, shop);

    // そよ風に揺れる色とりどりの花鉢
    const sway = Math.sin(ph * 2) > 0.3 ? 1 : 0;
    px(7, 17 - sway, "#f03854");
    px(9, 17, "#ffd834");
    px(11, 17 - (1 - sway), "#ff72b8");
    // 扉ガラスに小さなリース飾り
    px(16, 15, "#38a444");
    px(17, 15, "#ff72b8");

    // 屋根の上を軽やかに舞う小さな蝶
    const bx = Math.round(12 + Math.sin(ph) * 4.5);
    const by = Math.round(4.5 + Math.sin(ph * 2) * 1.1);
    const flap = Math.floor(f / 3) % 2 === 0;
    dot(bx, by, "#3d2224");
    if (flap) {
      dot(bx - 1, by - 1, "#ffd834");
      dot(bx + 1, by - 1, "#ff72b8");
      dot(bx - 1, by, "#ff9e24");
      dot(bx + 1, by, "#ff4898");
    } else {
      dot(bx - 1, by, "#ffd834");
      dot(bx + 1, by, "#ff72b8");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bld_flower_shop_8bit;
},
function(){
const bld_bus_stop_hut_8bit = (() => {
  // 小さなバス停　12fps・36コマ
  const S = 24, N = 36;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    L: "#8cdbff", B: "#46a2ec", b: "#2672be",
    G: "#b8e6ff", W: "#f2fbff", M: "#8a96aa", m: "#525c70",
    T: "#c87a38", t: "#8c4b22", R: "#e83848", C: "#2872c8"
  };

  const stop = [
    "..............CCC.",
    ".............CWWWC",
    "..LLLLLLLLL..CRWRC",
    ".BBBBBBBBBBb.CWWWC",
    ".bbbbbbbbbbb..CCC.",
    "..mGGWGmGGWm...m..",
    "..mGGGGmGGGm...M..",
    "..mGWGGmGGWm...m..",
    "..mTTTTtTTTm...M..",
    "..mttttttttm...m..",
    "..m..m..m..m...M..",
    "..m..m..m..m...m.."
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    stamp(3, 6, stop);

    // 屋根の上で揺れる小さな緑の葉
    const sway = Math.sin(ph * 2) > 0.25 ? 1 : 0;
    px(5, 7, "#308a38");
    px(5 - sway, 6, "#60c848");
    px(6, 6 - sway, "#60c848");

    // 停留所の丸い標識がきらりと光る
    const sp = f % 18;
    if (sp < 4) {
      px(18, 6, "#ffffff");
      if (sp === 1 || sp === 2) {
        px(17, 6, "#fff8b8");
        px(19, 6, "#fff8b8");
      }
    }
    // ガラスパネルに走る光沢
    if (f % 36 < 12) {
      const sx = 6 + Math.floor((f % 12) * 0.65);
      if (sx <= 13 && sx !== 10) px(sx, 12, "#ffffff");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return bld_bus_stop_hut_8bit;
},
function(){
const bld_camp_tent_blue_8bit = (() => {
  // 青い三角テント　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    L: "#5c9cf2", B: "#2a64c8", b: "#193e86",
    W: "#f2f6ff", D: "#1d2e5c",
    O: "#ff9a24", Y: "#ffe04a", F: "#fff8c4",
    G: "#58c246", g: "#2c8234"
  };

  const tent = [
    ".......BB.......",
    "......LWWB......",
    ".....LWDDbB.....",
    ".....BWDDWB.....",
    "....LBWDDBbB....",
    "....BWDODWWB....",
    "...LBDOYODWbB...",
    "...BWDOFFOWWB...",
    "..LBWOOYYOOWbB..",
    "..BWBOOYYOOBWW..",
    ".gBBWBOYYOBWWbGg",
    ".ggBWWOOOOOWWbgg"
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    stamp(4, 8, tent);

    // 頂上のポールと風に揺れる橙色の旗
    px(11, 7, "#b4bccf");
    px(11, 6, "#b4bccf");
    px(11, 5, "#ffe04a");
    for (let i = 0; i < 5; i++) {
      const wy = Math.round(Math.sin(ph * 2 - i * 0.9) * (i < 2 ? 0.35 : 0.7));
      px(12 + i, 5 + wy, i < 3 ? "#ffb038" : "#f07c18");
      if (i < 3) px(12 + i, 6 + wy, "#e06414");
    }

    // 中のランタンの灯りがゆらめく
    const flicker = Math.sin(ph * 4) + Math.cos(ph * 6) * 0.5;
    if (flicker > 0.35) {
      px(10, 16, "#ffe04a"); px(11, 16, "#fff8c4"); px(12, 16, "#ffe04a");
      px(11, 15, "#fff8c4");
    } else if (flicker < -0.35) {
      px(10, 16, "#ff9a24"); px(11, 16, "#ffe04a"); px(12, 16, "#ff9a24");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return bld_camp_tent_blue_8bit;
},
function(){
const veh_red_sedan_8bit = (() => {
  // 赤い乗用車　12fps・24コマ
  const S = 24, N = 24;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    H: "#ff8678", R: "#ec3c34", r: "#b41d24",
    G: "#70c8f8", g: "#ccf2ff", M: "#ced8e6",
    Y: "#fff6a8", O: "#ff9a38"
  };

  const body = [
    ".....HHHHHHH......",
    "....RggGRgGGR.....",
    "...RgGGGRGGGGrr...",
    ".HHHRRRRRRRRRRRr..",
    "YRRRRRRRRRRRRRRrO.",
    "MRRrrrrRRRRrrrrrM.",
    "rr.r...rrr....rrr."
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function wheel(cx, cy, spin) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) px(cx + dx, cy + dy, "#2b2d3c");
    px(cx, cy, "#d4dce8");
    const sp = [[0,-1],[1,0],[0,1],[-1,0]][spin % 4];
    px(cx + sp[0], cy + sp[1], "#eef4fc");
    px(cx - sp[0], cy - sp[1], "#8e98ac");
  }

  function scene(f) {
    const bob = Math.floor(f / 3) % 2 === 0 ? 0 : -1;
    const spin = Math.floor(f / 2);

    stamp(3, 9 + bob, body);
    wheel(7, 16, spin);
    wheel(16, 16, spin);

    // ドアハンドルとヘッドライトのきらり
    px(11, 13 + bob, "#ced8e6");
    if (f % 8 < 2) {
      px(2, 13 + bob, "#fff6a8");
      px(3, 13 + bob, "#ffffff");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return veh_red_sedan_8bit;
},
function(){
const veh_yellow_taxi_8bit = (() => {
  // 黄色いタクシー　12fps・24コマ
  const S = 24, N = 24;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    L: "#fff088", Y: "#ffd428", y: "#c88612",
    G: "#70c8f8", g: "#ccf2ff", B: "#24192a", W: "#fffdf4",
    M: "#ced8e6", O: "#ff7232", S: "#fff6b0"
  };

  const body = [
    ".......LLL........",
    ".....YYYYYYY......",
    "....YggGYgGGY.....",
    "...YgGGGYGGGGy....",
    ".LLLYYYYYYYYYYYy..",
    "SYYYYYYYYYYYYYYyO.",
    "YBWBWBWBWBWBWBWBM.",
    "yy.y...yyyy...yyy."
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function wheel(cx, cy, spin) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) px(cx + dx, cy + dy, "#2b2d3c");
    px(cx, cy, "#d4dce8");
    const sp = [[0,-1],[1,0],[0,1],[-1,0]][spin % 4];
    px(cx + sp[0], cy + sp[1], "#f2f6fc");
    px(cx - sp[0], cy - sp[1], "#8e98ac");
  }

  function scene(f) {
    const bob = Math.floor(f / 3) % 2 === 0 ? 0 : -1;
    const spin = Math.floor(f / 2);

    stamp(3, 8 + bob, body);

    // 屋根の表示灯がぴかりと光る
    const glow = f % 8 < 3;
    px(10, 7 + bob, glow ? "#fffcf0" : "#ffd428");
    px(11, 7 + bob, glow ? "#fff088" : "#ff9a24");
    if (glow) {
      px(10, 6 + bob, "#fff6b0");
      px(12, 7 + bob, "#fff088");
    }

    wheel(7, 16, spin);
    wheel(16, 16, spin);

    if (f % 6 < 2) px(2, 13 + bob, "#fff8c4");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return veh_yellow_taxi_8bit;
},
function(){
const veh_delivery_van_8bit = (() => {
  // 配達バン　12fps・24コマ
  const S = 24, N = 24;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    W: "#f6f8fc", w: "#c8d2e6", D: "#8896b0",
    B: "#2e78dc", b: "#58a2f2",
    G: "#70c8f8", g: "#ccf2ff",
    P: "#cc8436", p: "#965a1e", L: "#f0b860",
    Y: "#fff6a8", O: "#ff7232"
  };

  const van = [
    "...WWWWWWWWWWWW",
    "..WgGWWWWpLPWWW",
    ".WgGGWWWWLPLWWW",
    ".WGGGWWWWpPpWWW",
    ".WWWWWWWWWWWWWw",
    "YbbbbbbbbbbbbbO",
    "WBBBBBBBBBBBBBw",
    "DD.D..www..DDDw"
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function wheel(cx, cy, spin) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) px(cx + dx, cy + dy, "#2b2d3c");
    px(cx, cy, "#d4dce8");
    const sp = [[0,-1],[1,0],[0,1],[-1,0]][spin % 4];
    px(cx + sp[0], cy + sp[1], "#f2f6fc");
    px(cx - sp[0], cy - sp[1], "#8e98ac");
  }

  function scene(f) {
    const bob = Math.floor(f / 3) % 2 === 0 ? 0 : -1;
    const spin = Math.floor(f / 2);

    stamp(3, 8 + bob, van);

    // マフラーからぽふっと出る小さな白煙（右端余白を確保）
    const p1 = (f % 12) / 12;
    const sx = Math.round(18 + p1 * 2.1);
    const sy = Math.round(15 - p1 * 1.4);
    px(sx, sy, p1 < 0.55 ? "#f4f7fc" : "#d4deee");
    if (p1 < 0.55 && sx + 1 <= 20) px(sx + 1, sy, "#dce4f2");

    const p2 = ((f + 6) % 12) / 12;
    if (p2 < 0.65) {
      px(Math.round(18 + p2 * 1.8), Math.round(16 - p2 * 1.2), "#dce4f2");
    }

    wheel(6, 16, spin);
    wheel(14, 16, spin);

    if (f % 8 < 2) px(2, 13 + bob, "#fff8c4");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return veh_delivery_van_8bit;
},
function(){
const veh_city_bus_8bit = (() => {
  // 路線バス　12fps・24コマ
  const S = 24, N = 24;
  const K = "#24192a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  const pal = {
    W: "#f6f8fc", w: "#cad4e6",
    G: "#70c8f8", g: "#ccf2ff",
    B: "#2e92e4", b: "#1d5fa8", L: "#64c2ff",
    Y: "#ffd438", S: "#fff6b0", O: "#ff7a32"
  };

  const bus = [
    ".WWWWWWWWWWWWWWWW.",
    "WgGWWGGWGGWGGWGGWw",
    "WGGWWGGWGGWGGWGGWw",
    "WGGWWggWggWggWGGWw",
    "YLLLLLLLLLLLLLLLLY",
    "SBBBBBBBBBBBBBBBBO",
    "WbbbbBBBBBBBBbbbbw",
    "bb.b.bbbbbbbb.b.bb"
  ];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function stamp(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function wheel(cx, cy, spin) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) px(cx + dx, cy + dy, "#2b2d3c");
    px(cx, cy, "#d4dce8");
    const sp = [[0,-1],[1,0],[0,1],[-1,0]][spin % 4];
    px(cx + sp[0], cy + sp[1], "#f2f6fc");
    px(cx - sp[0], cy - sp[1], "#8e98ac");
  }

  function scene(f) {
    const bob = Math.floor(f / 4) % 2 === 0 ? 0 : -1;
    const spin = Math.floor(f / 2);

    stamp(3, 8 + bob, bus);

    // 窓に流れる白い光の反射
    const sx = 4 + (f % 16);
    if (sx <= 18 && g[(9 + bob) * S + sx] === "#70c8f8") {
      px(sx, 9 + bob, "#ffffff");
    }
    if (sx + 1 <= 18 && g[(10 + bob) * S + (sx + 1)] === "#70c8f8") {
      px(sx + 1, 10 + bob, "#ffffff");
    }

    wheel(7, 16, spin);
    wheel(16, 16, spin);

    // ヘッドライトがきらりと光る
    if (f % 8 < 2) px(3, 13 + bob, "#ffffff");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) {
          out[i] = K;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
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
return veh_city_bus_8bit;
}
]);
