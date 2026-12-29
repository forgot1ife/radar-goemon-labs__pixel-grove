window.pixelBatch("7041-8bit",[
function(){
const striped_tiger_tail_8bit = (() => {
  // 力強く揺れるトラの尻尾　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function disc(cx, cy, r, c) {
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        if (dx * dx + dy * dy <= r * r) px(cx + dx, cy + dy, c);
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

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const sway = Math.sin(ph);
    const pts = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = 10.5 + Math.sin(t * Math.PI * 1.9 - 0.5 + sway * 0.4) * (1.8 + t * 2.8) + t * sway * 2.1;
      const y = 19.0 - t * 14.5;
      const r = 2.4 - t * 0.7;
      pts.push({ t, x, y, r });
    }
    // 鮮やかな橙色の太い尾を先に塗る
    for (const p of pts) {
      disc(p.x, p.y, p.r, "#cf5210");
      disc(p.x - 0.2, p.y - 0.2, Math.max(0.9, p.r - 0.45), "#ff8c1f");
    }
    // 根元の淡いクリーム毛
    disc(pts[0].x, pts[0].y, 2.0, "#ffdba3");
    // くっきり細い黒いトラ縞（鮮やかな橙を際立たせる間隔）
    const stripeTs = [0.22, 0.39, 0.56, 0.73];
    for (const st of stripeTs) {
      const idx = Math.round(st * steps);
      const p = pts[idx];
      const next = pts[Math.min(steps, idx + 1)];
      const dx = next.x - p.x, dy = next.y - p.y;
      const len = Math.max(0.01, Math.hypot(dx, dy));
      const nx = -dy / len, ny = dx / len;
      for (let s = -p.r + 0.2; s <= p.r - 0.2; s += 0.6) {
        px(Math.round(p.x + nx * s), Math.round(p.y + ny * s), "#241620");
      }
    }
    // 先端の黒房
    for (let i = steps - 4; i <= steps; i++) {
      disc(pts[i].x, pts[i].y, pts[i].r - 0.1, "#241620");
    }
    // 背側の明るい橙ハイライト
    for (let i = 2; i < steps - 6; i += 2) {
      const p = pts[i];
      if (!stripeTs.some(st => Math.abs(p.t - st) < 0.055)) {
        px(Math.round(p.x - 0.8), Math.round(p.y - 0.6), "#ffc44d");
      }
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
return striped_tiger_tail_8bit;
},
function(){
const electric_pepper_grinder_8bit = (() => {
  // 片手で挽く電動ペッパーミル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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

  const body = [
    ".SSWWWss.",
    "SSWWWWssD",
    "DdddddddD",
    "DbpPbBpPD",
    "DpBbPpBbD",
    "DbPpBbPpD",
    "DPbPpBpBD",
    "DdddddddD",
    "SSWWWWssD",
    "DDDDDDDDD"
  ];
  const PAL = {
    S: "#adbcd0",
    W: "#e6eef7",
    s: "#6f8096",
    D: "#2c3142",
    d: "#49526b",
    p: "#4a3228",
    P: "#261918",
    b: "#78533b",
    B: "#5c3d2c"
  };

  function scene(f) {
    // 0コマ目も挽いている姿で見えるよう位相をずらす
    const active = ((f + 8) % N) < 38;
    const press = active ? 1 : 0;
    art(9, 3 + press, [
      ".rr.",
      "RRRR",
      "ddRR"
    ], { r: "#ff8c91", R: "#e0313d", d: "#991b2b" });
    art(7, 6, body, PAL);
    const shift = active ? Math.floor(f / 3) % 4 : 0;
    for (let y = 9; y <= 12; y++) {
      const idx = (y + shift) % 3;
      px(10 + idx, y, "#8c5c3e");
      px(14 - idx, y, "#24171a");
      px(8, y, "#d4ebff");
    }
    if (active) {
      for (let x = 9; x <= 13; x++) dot(x, 15, x === 11 ? "#ffffff" : "#ffe042");
      // ぱらぱら落ちる黒い胡椒粒（y=17..21）
      for (let i = 0; i < 6; i++) {
        const life = (f * 2 + i * 5) % 12;
        const py = 17 + Math.floor(life / 3);
        const px0 = 8 + i + Math.round(Math.sin(life * 0.9 + i * 2.1) * 0.8);
        if (py >= 17 && py <= 21) dot(px0, py, i % 3 === 0 ? "#69432c" : "#251728");
      }
    } else {
      for (let x = 9; x <= 13; x++) dot(x, 15, "#7a7052");
    }
    if (f % 24 < 8) {
      dot(10, 7, "#ffffff");
      dot(10, 14, "#ffffff");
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
return electric_pepper_grinder_8bit;
},
function(){
const cranberry_rosemary_fizz_8bit = (() => {
  // 赤い実とハーブのクランベリー炭酸　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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

  const glass = [
    "gWWWWWWWWg",
    "gWRRRRRRWg",
    "gWrrrrrrRg",
    "gWrrIIrrRg",
    "gWrIPprrRg",
    "gWrrrrddrg",
    "gWrrddIrdg",
    "gWrddIPpdg",
    "gWrddddrdg",
    "gWrrddddrg",
    "gWddIIrdbg",
    "gWdIppdbbg",
    "gWbbbbbdbg",
    "gGGGGGGGGg",
    ".gggggggg."
  ];
  const PAL = {
    g: "#9cb5cf",
    G: "#6c84a3",
    W: "#edf6ff",
    R: "#eb4264",
    r: "#c91c42",
    d: "#9c1134",
    b: "#6e0a25",
    I: "#ffd6df",
    P: "#ff99ad",
    p: "#f0627f"
  };

  function scene(f) {
    // ローズマリーの小枝（グラス右上から伸びる）
    const sway = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.55);
    art(12 + sway, 3, [
      "...hH",
      "..hHh",
      ".hH..",
      "hH..."
    ], { h: "#266639", H: "#52b86a" });
    art(13 + sway, 4, [
      ".h.H",
      "H.h."
    ], { h: "#1d4f2d", H: "#49a860" });

    art(6, 6, glass, PAL);
    px(9, 7, "#ff3352"); px(10, 7, "#ff8da0");
    px(9, 8, "#b81434"); px(10, 8, "#e32948");
    px(12, 8, "#ff3352"); px(13, 8, "#ff99aa");
    px(12, 9, "#a30f2e");

    px(10, 9, "#ffffff");
    px(10, 13, "#fff0f3");
    const bubbles = [
      { x: 9, off: 0 },
      { x: 11, off: 4 },
      { x: 13, off: 8 },
      { x: 10, off: 12 },
      { x: 14, off: 2 },
      { x: 12, off: 6 }
    ];
    for (const b of bubbles) {
      const step = (Math.floor(f / 2) + b.off) % 10;
      const by = 18 - step;
      if (by >= 8 && by <= 18) {
        dot(b.x, by, step % 3 === 0 ? "#ffffff" : "#ffd6e0");
      }
    }
    if (f % 24 < 8) dot(7, 6, "#ffffff");
    if (f % 24 >= 12 && f % 24 < 20) dot(14, 10, "#fff2f5");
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
return cranberry_rosemary_fizz_8bit;
},
function(){
const blue_agapanthus_globe_8bit = (() => {
  // 水色の小花が球状に咲くアガパンサス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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

  const leaves = [
    "...gG...g...",
    "..gG.G..Gg..",
    ".Gg..Gg..gG.",
    "gG...GG...Gg",
    "g...GGGG...g"
  ];
  const globe = [
    "...L.W.L....",
    ".L.bBbLbB.L.",
    "L.bWBgGBWb.L",
    ".BLWggGGWLB.",
    "b.bLGggGLb.b",
    ".L.BbLLbB.L.",
    "..b.LBBb.b..",
    "...L.b.L...."
  ];
  const PAL = {
    g: "#266135",
    G: "#48a35c",
    b: "#3e59b5",
    B: "#6b8ff0",
    L: "#9ebeff",
    W: "#e0ecff"
  };

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 1.1);
    art(6, 16, leaves, PAL);
    for (let y = 10; y <= 19; y++) {
      const t = (19 - y) / 9;
      const sx = 11 + Math.round(sway * t);
      px(sx, y, "#347d47");
      px(sx + 1, y, "#53b368");
    }
    art(6 + sway, 3, globe, PAL);
    const sp = f % 24;
    if (sp < 6) dot(9 + sway, 4, "#ffffff");
    if (sp >= 8 && sp < 14) dot(14 + sway, 6, "#ffffff");
    if (sp >= 16 && sp < 22) dot(10 + sway, 9, "#eef5ff");
    if (f >= 24 && f < 30) dot(13 + sway, 4, "#d6f2ff");
    dot(11 + sway, 3, sp % 12 < 6 ? "#ffffff" : "#9ebeff");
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
return blue_agapanthus_globe_8bit;
},
function(){
const focus_zen_halo_ui_8bit = (() => {
  // 集中モードを示す静かな同心円UI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#12242c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const breath = 0.5 - 0.5 * Math.cos(ph);
    // 呼吸に合わせて滑らかに伸縮する二本の白い同心円環
    const rInner = 4.2 + breath * 1.4;
    const rOuter = 6.6 + breath * 1.25;
    const cx = 11.5, cy = 11.5;

    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 8.95) continue;
        // 深い青緑のバッジ地色（白い円環が明るい背景でも際立つ）
        let c = d > 7.9 ? "#0b313a" : d > 5.0 ? "#124c57" : "#1c6b75";
        // 外側の細い白い円環
        if (Math.abs(d - rOuter) < 0.52) {
          c = breath > 0.35 ? "#dcfcfc" : "#a8e6e6";
        }
        // 内側の白い円環
        if (Math.abs(d - rInner) < 0.55) {
          c = "#f2ffff";
        }
        // 中央の静かな丸い光点
        if (d <= 2.35) {
          if (x < cx && y < cy) c = "#e8ffff";
          else if (d <= 1.35) c = "#8cf0ee";
          else c = "#3bb4bc";
        }
        px(x, y, c);
      }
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
return focus_zen_halo_ui_8bit;
},
function(){
const autumn_vineyard_arch_8bit = (() => {
  // 黄金のぶどう棚が続く秋の道　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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

  const vignette = [
    "..rROooYYooORr..",
    ".rRROYYyyYYORRr.",
    "rROOyPPssPPyOORr",
    "rOYyPsWWWWsPyYOr",
    "oRypPsWwwWsPpyRo",
    "oRyt.swCCws.tyRo",
    "ROt..sCCCCs..tOR",
    "rOt..sCccCs..tOr",
    "rOt.dCCssCCd.tOr",
    "rOt.dCssssCd.tOr",
    "oOt.dCssssCd.tOo",
    "oBt.sCssssCs.tBo",
    "rBt.sCCCCCCs.tBr",
    ".rBtdcCCCCcdtBr.",
    ".rBBtddddddtBBr.",
    "..BBbbbbbbbbBB.."
  ];
  const PAL = {
    r: "#7a2024",
    R: "#b82e28",
    O: "#de6824",
    o: "#a3461f",
    Y: "#f5b832",
    y: "#ffd866",
    P: "#6e2b8f",
    p: "#ab52db",
    s: "#fceeb8",
    W: "#fff8d6",
    w: "#fae496",
    C: "#e8c474",
    c: "#c99844",
    d: "#96612a",
    t: "#5c341f",
    B: "#6e4728",
    b: "#4a2e1c"
  };

  function scene(f) {
    art(4, 3, vignette, PAL);
    for (let y = 5; y <= 16; y++) {
      px(3, y, y < 9 ? "#b82e28" : y < 13 ? "#8c3d22" : "#5c341f");
      px(20, y, y < 9 ? "#b82e28" : y < 13 ? "#8c3d22" : "#5c341f");
    }
    for (let x = 6; x <= 17; x++) {
      px(x, 19, "#4a2e1c");
    }
    // 頭上の両脇に垂れ下がる紫のぶどう房
    const grapes = [[7, 6], [8, 6], [7, 7], [8, 7], [7, 8], [15, 6], [16, 6], [15, 7], [16, 7], [16, 8]];
    for (const [gx, gy] of grapes) px(gx, gy, "#5b1e7a");
    dot(8, 6, "#bd6ef2");
    dot(15, 6, "#bd6ef2");
    // 道の両脇に続く小さな影と太陽の光
    const ph = (f / N) * Math.PI * 2;
    const gleam = Math.round(Math.sin(ph) * 1.1);
    dot(11 + gleam, 6, "#ffffff");
    dot(12 + gleam, 7, "#fffbe0");
    if (f % 16 < 8) {
      dot(10, 12, "#fff5c2");
      dot(13, 14, "#ffe28a");
    } else {
      dot(12, 11, "#fff5c2");
      dot(11, 15, "#ffe28a");
    }
    if (f % 24 < 6) dot(9, 4, "#fff2a8");
    if (f % 24 >= 12 && f % 24 < 18) dot(14, 4, "#ffe478");
    const ly = 6 + (Math.floor(f / 6) % 10);
    const lx = 11 + Math.round(Math.sin(ph * 2) * 1.4);
    if (ly <= 16) dot(lx, ly, "#ffd95e");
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
return autumn_vineyard_arch_8bit;
},
function(){
const leather_stitching_pony_8bit = (() => {
  // 革を挟んで縫う木製レーシングポニー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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

  const pony = [
    "....LLLr........",
    "....LLRr........",
    "....LLRr........",
    "....wW.W........",
    "....wW.W........",
    "...wW..Ww..RR...",
    "..bSSSSSSSBRrR..",
    "...wW..Ww..RR...",
    "...wW..Ww..rR...",
    "..wWW..WWw......",
    "..wWW..WWw......",
    "..wwW..Www......",
    "HHHHHHHHHHHHHHHH",
    "MMMMMMMMMMMMMMMM",
    "DDDDDDDDDDDDDDDD"
  ];
  const PAL = {
    L: "#e63946",
    R: "#ff6b78",
    r: "#9e1c2b",
    w: "#8c4f26",
    W: "#c98242",
    S: "#d8e4f0",
    b: "#7d92ab",
    B: "#5a6b82",
    H: "#ebaa63",
    M: "#b87338",
    D: "#7d4520"
  };

  function scene(f) {
    art(4, 5, pony, PAL);
    for (let x = 7; x <= 13; x += 2) px(x, 11, "#9cb2cc");
    px(16, 10, "#ff99a2");
    const ph = (f / N) * Math.PI * 2;
    const sweep = Math.sin(ph);
    const nx = Math.round(12 + sweep * 4.0);
    for (let x = 8; x <= 11; x++) dot(x, 6, "#fff5db");
    const dir = Math.cos(ph) >= 0 ? 1 : -1;
    dot(nx - dir * 2, 6, "#8aa2bd");
    dot(nx - dir, 6, "#d9ecff");
    dot(nx, 6, "#ffffff");
    const sp = f % 24;
    if (sp >= 4 && sp <= 8) {
      dot(nx, 5, "#fff8d6");
      dot(nx, 7, "#fff8d6");
      dot(nx + 1, 6, "#ffffff");
    }
    if (f >= 28 && f <= 32) {
      dot(nx, 6, "#ffffff");
      dot(nx, 5, "#ffe47a");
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
return leather_stitching_pony_8bit;
},
function(){
const wooden_spice_mill_duo_8bit = (() => {
  // 丸頭の白木と茶木の塩胡椒挽き　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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

  const millShape = [
    "...k...",
    "..HHL..",
    ".HLLLs.",
    ".HLLLs.",
    "..ss...",
    ".HLLLs.",
    ".HLLLs.",
    "..HLs..",
    "..HLs..",
    ".HLLLs.",
    ".HLLLs.",
    "HHLLLsS",
    "HHLLLsS",
    "HLLLLsS",
    ".ssSSS."
  ];
  const LIGHT = {
    k: "#aeb9cc",
    H: "#fff6e3",
    L: "#ead6b3",
    s: "#bda27c",
    S: "#8f7553"
  };
  const DARK = {
    k: "#d4b26a",
    H: "#cf874e",
    L: "#9c5c32",
    s: "#6b3b1e",
    S: "#4a2514"
  };

  function scene(f) {
    // 左に白木ミル、右に胡桃色ミル
    art(4, 4, millShape, LIGHT);
    art(13, 4, millShape, DARK);

    // 上部の丸頭がくるりと回転する光沢と木目模様
    const rot = Math.floor(f / 4) % 4;
    const gxL = 5 + rot;
    const gxD = 14 + ((rot + 2) % 4);
    if (gxL <= 9) {
      dot(gxL, 6, "#ffffff");
      dot(gxL, 7, "#f5ead2");
    }
    if (gxD <= 18) {
      dot(gxD, 6, "#ffcb91");
      dot(gxD, 7, "#b87342");
    }
    // 回転中の小さなねじのきらめき
    if (f % 16 < 4) dot(7, 4, "#ffffff");
    if (f % 16 >= 8 && f % 16 < 12) dot(16, 4, "#fff2bd");

    // 胴体を流れる艶やかな木目ハイライト
    const sheen = f % 24;
    if (sheen < 10) {
      const sy = 9 + sheen;
      if (sy <= 17) {
        dot(6, sy, "#fffbf0");
        dot(15, sy, "#e6a46c");
      }
    }
    // くびれの陰影と台座の木目
    px(7, 11, "#9c805a");
    px(16, 11, "#4f2a15");
    px(6, 15, "#c9b08a");
    px(15, 15, "#784222");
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
return wooden_spice_mill_duo_8bit;
},
function(){
const rotary_dial_encoder_8bit = (() => {
  // 大きな銀ノブの映像編集ダイヤル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1826";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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

  const leds = [
    [5, 13],
    [5, 10],
    [6, 7],
    [9, 5],
    [13, 5]
  ];

  function scene(f) {
    const ph = (f / N) * Math.PI * 2;
    const sweep = 0.5 - 0.5 * Math.cos(ph);
    const angle = -Math.PI * 0.95 + sweep * Math.PI * 0.95;

    // 重厚な黒い角丸台形コンソール土台
    for (let y = 4; y <= 19; y++) {
      const halfW = y < 8 ? 6 + (y - 4) * 0.6 : y > 16 ? 8.3 - (y - 16) * 0.5 : 8.5;
      const x0 = Math.round(11.5 - halfW);
      const x1 = Math.round(11.5 + halfW);
      for (let x = x0; x <= x1; x++) {
        if (y === 19 || y === 18) px(x, y, "#1b202b");
        else if (y === 17) px(x, y, "#242a38");
        else if (y === 4 || x === x0 || x === x1) px(x, y, "#4f5970");
        else px(x, y, "#303647");
      }
    }
    // 大きな銀色のロータリーノブの側面
    for (let y = 8; y <= 16; y++) {
      for (let x = 7; x <= 17; x++) {
        const d = Math.hypot((x - 12.0) / 4.8, (y - 12.4) / 3.6);
        if (d <= 1.0) {
          px(x, y, x < 12 ? "#94a6bd" : "#5e6e85");
        }
      }
    }
    // ノブの上面（滑らかなヘアライン銀色）
    for (let y = 6; y <= 13; y++) {
      for (let x = 7; x <= 17; x++) {
        const d = Math.hypot((x - 12.0) / 4.6, (y - 9.6) / 3.4);
        if (d <= 1.0) {
          const highlight = Math.cos(Math.atan2(y - 9.6, x - 12.0) - angle * 0.5);
          if (highlight > 0.45) px(x, y, "#f5f9ff");
          else if (highlight > -0.1) px(x, y, "#cfdbe8");
          else px(x, y, "#96a8bf");
        }
      }
    }
    // ノブ上面の青い目盛り点
    const ix = Math.round(12.0 + Math.cos(angle) * 2.6);
    const iy = Math.round(9.6 + Math.sin(angle) * 1.9);
    dot(ix, iy, "#2196ff");
    dot(ix, iy - 1, "#b0f2ff");

    // 周囲の青い目盛り灯（くっきり点灯）
    const litCount = Math.round(1 + sweep * (leds.length - 1));
    for (let i = 0; i < leds.length; i++) {
      const [lx, ly] = leds[i];
      if (i < litCount) {
        dot(lx, ly, i === litCount - 1 ? "#e0fbff" : "#3bc9ff");
      } else {
        dot(lx, ly, "#224666");
      }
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
return rotary_dial_encoder_8bit;
},
function(){
const coral_branch_ring_holder_8bit = (() => {
  // 赤い珊瑚枝の指輪ディスプレイ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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

  const dish = [
    "...pppppppppp...",
    ".ppWWWWWWWWWWpp.",
    "pWWwwwwwwwwwwWWp",
    ".pSSSSSSSSSSSSp.",
    "..ssssssssssss.."
  ];
  const coral = [
    "....CC......C...",
    "...CRc.....CR...",
    ".C..CR...C.CR...",
    "CR..CR..CR.CR...",
    "CRc.cRRcR..cR...",
    ".cRR.cRR..cR....",
    "..cRR.cRRcR.....",
    "...cRRcRRR......",
    ".....cRRR.......",
    "......RRR.......",
    "......RRc.......",
    "......RRc......."
  ];
  const PAL = {
    p: "#d4e3f0",
    W: "#f7fbff",
    w: "#e2edf7",
    S: "#b1c6db",
    s: "#7d96b0",
    C: "#ff7e66",
    R: "#e63229",
    c: "#a11a1e"
  };

  function scene(f) {
    art(4, 15, dish, PAL);
    art(5, 4, coral, PAL);
    // 左枝に掛かる金の指輪（中央に穴を残して読みやすく）
    px(5, 9, "#ffd95c"); px(6, 9, "#e6a420");
    px(5, 10, "#e6a420"); px(7, 10, "#b87414");
    px(5, 11, "#d9921c"); px(6, 11, "#f7c845"); px(7, 11, "#b87414");
    // 宝石（下に輝く水色のジェム）
    px(6, 12, "#45d4ff");
    px(6, 13, "#1c9cd6");

    const sp = f % 24;
    if (sp < 4) {
      dot(6, 12, "#e8ffff");
    } else if (sp >= 4 && sp < 7) {
      dot(6, 12, "#ffffff");
      dot(5, 12, "#9ef0ff");
      dot(7, 12, "#9ef0ff");
      dot(6, 11, "#9ef0ff");
      dot(6, 13, "#9ef0ff");
    }
    const cy = 14 - Math.floor((f % 24) / 3);
    if (cy >= 5 && cy <= 13) dot(11, cy, "#ffb3a1");
    const dx = 6 + (f % 16);
    if (dx <= 16) {
      dot(dx, 16, "#ffffff");
      if (dx + 1 <= 16) dot(dx + 1, 17, "#f0f7ff");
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
return coral_branch_ring_holder_8bit;
}
]);
