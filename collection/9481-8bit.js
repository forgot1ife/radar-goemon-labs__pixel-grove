window.pixelBatch("9481-8bit",[
function(){
const tool_wooden_barrel_8bit = (() => {
  // 木の酒樽 12fps・32コマ
  const S = 24, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#1d1215",
    d: "#6e391c",
    m: "#a45b2b",
    l: "#cf823e",
    h: "#f0b265",
    r: "#4a2414",
    p: "#351810",
    i: "#2c2f42",
    I: "#4f5670",
    s: "#91a2bf",
    W: "#eef6ff"
  };

  const shape = [
    "...KKKKKKKKKKKK...",
    "..KhllmmlmmmmlmdK.",
    ".KhlKrrrrrrrrrKmdK",
    ".KhllmmllmmmmlmmdK",
    "KhllKmmKllKmmKmmdK",
    "KIIIIIIIIIIIIIIIIK",
    "KiisiIisIIsiIisiiK",
    "KhlmKmmKllKmmKmmdK",
    "KhlmKmmKllKmmKmmdK",
    "KhlmKmmKppKmmKmmdK",
    "KhlmKmmKprKmmKmmdK",
    "KhlmKmmKllKmmKmmdK",
    "KIIIIIIIIIIIIIIIIK",
    "KiisiIisIIsiIisiiK",
    ".KhlKmmKllKmmKmmdK",
    ".KdmlmmKllKmmKmdK.",
    "..KddmmmmmddmmdK..",
    "...KKKKKKKKKKKK..."
  ];

  function drawGrid(grid) {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ch = grid[y * S + x];
        if (!ch || !PAL[ch]) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const grid = new Array(S * S).fill("");
    const rock = Math.sin((t / N) * Math.PI * 2);
    const lean = rock > 0.48 ? 1 : rock < -0.48 ? -1 : 0;
    const bounce = Math.abs(Math.sin((t / N) * Math.PI * 4)) > 0.82 ? -1 : 0;
    const sheenPos = Math.floor((t % 16) * 1.4) - 2;

    for (let j = 0; j < shape.length; j++) {
      const tilt = lean !== 0 && j < 5 ? lean : 0;
      const y = 3 + j + (j >= 14 ? 0 : bounce);
      const row = shape[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if ((j === 5 || j === 6 || j === 12 || j === 13) && ch !== "K") {
          const d = i - (sheenPos + (j >= 12 ? 3 : 0));
          if (d === 0 || (d === 1 && (j === 5 || j === 12))) ch = "W";
          else if (d === -1 || d === 2) ch = "s";
        }
        const px = 3 + tilt + i;
        if (px >= 1 && px <= S - 2 && y >= 1 && y <= S - 2) {
          grid[y * S + px] = ch;
        }
      }
    }

    if (bounce === -1) {
      for (let i = 4; i < 14; i++) {
        if (!grid[17 * S + 3 + i] && grid[16 * S + 3 + i]) {
          grid[17 * S + 3 + i] = i % 4 === 0 ? "K" : "d";
        }
      }
    }
    if (t >= 6 && t <= 10) {
      const sy = 8 + bounce;
      grid[sy * S + 6] = "W";
      if (t >= 7 && t <= 9) {
        grid[(sy - 1) * S + 6] = "W";
        grid[(sy + 1) * S + 6] = "W";
      }
    }
    if (t >= 22 && t <= 26) {
      const sy = 15 + bounce;
      grid[sy * S + 16] = "W";
      if (t >= 23 && t <= 25) {
        grid[sy * S + 15] = "W";
        grid[sy * S + 17] = "W";
      }
    }

    drawGrid(grid);
    return canvas;
  };
})();
return tool_wooden_barrel_8bit;
},
function(){
const tool_wooden_crate_8bit = (() => {
  // 木製の荷物箱 12fps・32コマ
  const S = 24, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#1d1215",
    H: "#f5c273",
    l: "#d68c42",
    m: "#a85e2b",
    d: "#6f391b",
    D: "#472212",
    n: "#2e2c3b",
    W: "#fff6d9"
  };

  const crate = [
    ".....KKKKKKKKKKKK..",
    "...KKHHHHHHHHHHHlK.",
    ".KKHHlllHHlllHllmK.",
    "KHHHHHHHHHHHHHHmmdK",
    "KKKKKKKKKKKKKKKmdDK",
    "KnHHHHHHHHHHHnKmDDK",
    "KHKKddddddddKKmKDDK",
    "KHKdHHllllmmKmKdDDK",
    "KHKdmHHlllmmKmKDDDK",
    "KHKddmHHllmmKmKdDDK",
    "KHKdddmHHlmmKmKDDDK",
    "KHKddddmHHmmKmKdDDK",
    "KHKddlllmHHmKmKDDDK",
    "KHKdmmlllmHHKmKdDDK",
    "KHKdddddddddKmKDDK.",
    "KnllllllllllnKmDK..",
    "KmmmmmmmmmmmmKDK...",
    "KKKKKKKKKKKKKKK...."
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const hopCycle = t % 16;
    const dy = hopCycle >= 2 && hopCycle <= 6 ? -1 : 0;
    const squash = hopCycle === 7 || hopCycle === 8;
    const sheen = (t % 24) - 2;
    const startX = 2;
    const startY = 3 + dy;

    for (let j = 0; j < crate.length; j++) {
      if (squash && j === 1) continue;
      const y = startY + (squash && j > 1 ? j - 1 : j) + (squash ? 1 : 0);
      if (y < 1 || y > S - 2) continue;
      const row = crate[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (j <= 5 && (ch === "H" || ch === "l")) {
          const d = (i + j) - sheen;
          if (d === 0 || d === 1) ch = "W";
        }
        if (j === 5 && i >= 2 && i <= 12 && i === sheen) {
          ch = "W";
        }
        const x = startX + i;
        if (x < 1 || x > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    if (t >= 8 && t <= 13) {
      const sx = 17, sy = 4 + dy;
      ctx.fillStyle = PAL.W;
      ctx.fillRect(sx, sy, 1, 1);
      if (t >= 9 && t <= 11) {
        ctx.fillRect(sx - 1, sy, 1, 1);
        ctx.fillRect(sx + 1, sy, 1, 1);
        ctx.fillRect(sx, sy - 1, 1, 1);
        ctx.fillRect(sx, sy + 1, 1, 1);
      }
    }

    return canvas;
  };
})();
return tool_wooden_crate_8bit;
},
function(){
const tool_fishing_rod_wood_8bit = (() => {
  // 木の釣り竿 12fps・36コマ
  const S = 24, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#1b1420",
    g: "#4f2a1d",
    d: "#733b1c",
    m: "#ad6028",
    h: "#e6a04e",
    b: "#1d4b94",
    B: "#3688eb",
    c: "#8ad4ff",
    w: "#eef6ff",
    R: "#e8303e",
    r: "#9e1628",
    W: "#fff8f2",
    q: "#b9c5d6",
    Y: "#fff2a8"
  };

  function put(grid, x, y, c) {
    if (x >= 1 && x <= S - 2 && y >= 1 && y <= S - 2) {
      grid[y * S + x] = c;
    }
  }

  function drawLine(grid, x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      put(grid, Math.round(x0 + (x1 - x0) * i / steps), Math.round(y0 + (y1 - y0) * i / steps), c);
    }
  }

  const bobber = [
    "..KKK..",
    ".KRRrK.",
    "KRWWRRK",
    "KRRRRrK",
    "KWWWqqK",
    ".KqqqK.",
    "..KKK.."
  ];

  const reel = [
    ".KKK.",
    "KcBBK",
    "KBBbK",
    ".KKK."
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const grid = new Array(S * S).fill("");

    let tug = 0;
    if (t >= 8 && t <= 11) tug = 2;
    else if (t === 7 || t === 12) tug = 1;
    else if (t >= 13 && t <= 15) tug = -1;
    else if (t >= 24 && t <= 26) tug = 1;

    const bend = tug > 0 ? 1 : 0;
    const tipX = 18;
    const tipY = 3 + bend;
    const sway = Math.round(Math.sin((t / N) * Math.PI * 2) * 0.5);
    const bobX = 14 + sway;
    const bobY = 12 + tug;

    // しなる木の竿本体
    const fg = new Array(S * S).fill("");
    drawLine(fg, 3, 19, 10, 12, "m");
    drawLine(fg, 10, 12, 14, 7, "m");
    drawLine(fg, 14, 7, tipX, tipY, "h");
    put(fg, 3, 19, "g");
    put(fg, 4, 18, "g");
    put(fg, 4, 19, "d");
    put(fg, 5, 18, "d");
    put(fg, 7, 15, "h");
    put(fg, 9, 13, "h");
    put(fg, 12, 9, "h");
    put(fg, 15, 6 + bend, "h");

    // 竿にだけ濃い暗色の輪郭を自動付与
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (fg[i]) continue;
        if (fg[i - 1] || fg[i + 1] || fg[i - S] || fg[i + S]) {
          grid[i] = "K";
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (fg[i]) grid[i] = fg[i];

    // 釣り糸を輪郭の上に引いて途切れないよう接続
    drawLine(grid, tipX, tipY + 1, bobX + 3, bobY, "w");

    // 青いリールをグリップ付近に配置
    for (let j = 0; j < reel.length; j++) {
      for (let i = 0; i < reel[j].length; i++) {
        const ch = reel[j][i];
        if (ch !== ".") put(grid, 6 + i, 14 + j, ch);
      }
    }
    put(grid, 7, 15, "w");

    // 赤白の丸いウキ
    for (let j = 0; j < bobber.length; j++) {
      for (let i = 0; i < bobber[j].length; i++) {
        const ch = bobber[j][i];
        if (ch !== ".") put(grid, bobX + i, bobY + j, ch);
      }
    }

    // 水面引き込み時の波紋＆飛沫ドット
    if (t >= 8 && t <= 13) {
      const rippleY = bobY + 7;
      put(grid, bobX - 1, rippleY - 1, "c");
      put(grid, bobX + 7, rippleY - 1, "c");
      if (t >= 9 && t <= 12) {
        put(grid, bobX, rippleY, "w");
        put(grid, bobX + 6, rippleY, "w");
        put(grid, bobX + 1, rippleY, "c");
        put(grid, bobX + 5, rippleY, "c");
      }
    } else if (t >= 25 && t <= 27) {
      put(grid, bobX - 1, bobY + 5, "c");
      put(grid, bobX + 7, bobY + 5, "c");
    }

    if (t >= 17 && t <= 20) {
      put(grid, tipX + 1, tipY - 1, "Y");
    }

    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const ch = grid[y * S + x];
        if (!ch || !PAL[ch]) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  };
})();
return tool_fishing_rod_wood_8bit;
},
function(){
const tool_hammer_wood_8bit = (() => {
  // 大工の金槌 12fps・24コマ
  const S = 24, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#15131e",
    i: "#2c3142",
    I: "#525d78",
    s: "#97a7c7",
    W: "#f0f6ff",
    d: "#6e3819",
    m: "#ad6028",
    h: "#e6a04e",
    g: "#3f2035",
    Y: "#fff0a8"
  };

  // 通常・振り下ろし・振り上げの3ポーズを独立手打ちで定義
  const poseMid = [
    "....KKKKKK........",
    "...KssIIIIKKKK....",
    "..KWsIIIIIIIisK...",
    ".KWsIIIIiIiiiIIK..",
    ".KsiIIiKhhKiiKIK..",
    "..KKK..KmhK...KK..",
    ".......KdmhK......",
    "........KdmhK.....",
    ".........KdmhK....",
    "..........KdmhK...",
    "...........KdmhK..",
    "............KdmhK.",
    ".............KggK.",
    "..............KggK",
    "..............KgK.",
    "...............K.."
  ];

  const poseHit = [
    ".KKKKKK...........",
    "KssIIIIKKKKK......",
    "KWsIIIIIIIIIK.....",
    "KsiIIIIIIIIIIK....",
    "KsiIIiKhhKiiKK....",
    ".KKK..KdmhK..K....",
    ".......KdmhK......",
    "........KdmhK.....",
    ".........KdmhK....",
    "..........KdmhK...",
    "...........KdmhK..",
    "............KdmhK.",
    ".............KggK.",
    "..............KggK",
    "...............KK."
  ];

  const poseUp = [
    "......KKKKKK......",
    ".....KssIIIIKKKK..",
    "....KWsIIIIIIIisK.",
    "...KWsIIIIiIiiiIIK",
    "...KsiIIiKmhKiiKK.",
    "....KKK..KmhK.....",
    ".........KdmhK....",
    ".........KdmhK....",
    "..........KdmhK...",
    "..........KdmhK...",
    "...........KdmhK..",
    "...........KdmhK..",
    "............KggK..",
    "............KggK..",
    ".............KK..."
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    // トントンと2回軽く振り下ろすリズム
    let rows = poseMid, ox = 3, oy = 4;
    if ((t >= 2 && t <= 4) || (t >= 11 && t <= 13)) {
      rows = poseUp; ox = 4; oy = 3;
    } else if ((t >= 6 && t <= 8) || (t >= 15 && t <= 17)) {
      rows = poseHit; ox = 2; oy = 5;
    }

    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = ox + i, y = oy + j;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // 叩く瞬間の小さな衝撃キラめき
    if (t === 6 || t === 7 || t === 15 || t === 16) {
      ctx.fillStyle = PAL.Y;
      ctx.fillRect(1, 5, 1, 1);
      ctx.fillRect(2, 4, 1, 1);
      ctx.fillStyle = PAL.W;
      ctx.fillRect(1, 8, 1, 1);
      if (t === 7 || t === 16) {
        ctx.fillStyle = PAL.Y;
        ctx.fillRect(1, 10, 1, 1);
      }
    }

    // 金属ヘッドの光沢走査
    const gx = (t % 12) + 2;
    if (rows === poseMid && gx >= 4 && gx <= 9) {
      ctx.fillStyle = PAL.W;
      ctx.fillRect(ox + gx, oy + 2, 1, 1);
    }

    return canvas;
  };
})();
return tool_hammer_wood_8bit;
},
function(){
const tool_wrench_silver_8bit = (() => {
  // 銀のスパナ 12fps・32コマ
  const S = 24, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#15192a",
    d: "#4c5a78",
    r: "#6a7a99",
    m: "#8b9ec0",
    l: "#c0cee3",
    W: "#f5f9ff"
  };

  // 両端のU字口をくっきり開いた3ポーズ
  const pose0 = [
    "............KKKK...",
    "...........KlWWmK..",
    "..........KlWlKK...",
    "..........KlWK.....",
    "..........KllK..KK.",
    "..........KlmKKldK.",
    ".........KlWrmlmdK.",
    "........KlWrmlmdK..",
    ".......KlWrmlmdK...",
    "......KlWrmlmdK....",
    ".....KlWrmlmdK.....",
    "....KlWrmlmdK......",
    "..KKlWrmlmdK.......",
    ".KlWmmlmKK.........",
    ".KlWK..K...........",
    ".KdK..KdK..........",
    "..KK.KmdK..........",
    "...KKKKK..........."
  ];

  const pose1 = [
    "...........KKKK....",
    "..........KlWWmK...",
    ".........KlWlKK....",
    ".........KlWK......",
    ".........KllK..KK..",
    ".........KlmKKldK..",
    "........KlWrmlmdK..",
    "........KlWrmlmdK..",
    ".......KlWrmlmdK...",
    "......KlWrmlmdK....",
    ".....KlWrmlmdK.....",
    ".....KlWrmlmdK.....",
    "...KKlWrmlmdK......",
    "..KlWmmlmKK........",
    "..KlWK..K..........",
    "..KdK..KdK.........",
    "...KK.KmdK.........",
    "....KKKKK.........."
  ];

  const pose2 = [
    ".............KKKK..",
    "............KlWWmK.",
    "...........KlWlKK..",
    "...........KlWK....",
    "...........KllK..KK",
    "..........KlmmKKldK",
    ".........KlWrmlmdK.",
    "........KlWrmlmdK..",
    ".......KlWrmlmdK...",
    "......KlWrmlmdK....",
    ".....KlWrmlmdK.....",
    "...KKlWrmlmdK......",
    "..KlWrmmlmKK.......",
    ".KlWmmK..K.........",
    ".KdK..KdK..........",
    ".KmdK.KmdK.........",
    "..KKKKKKK.........."
  ];

  function drawMask(rows, ox, oy, sheen) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (ch === "m" || ch === "l") {
          const diag = (i + (rows.length - j)) - sheen;
          if (diag === 0 || diag === 1) ch = "W";
        }
        const x = ox + i, y = oy + j;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const sway = Math.sin((t / N) * Math.PI * 2);
    const rows = sway > 0.48 ? pose2 : sway < -0.48 ? pose1 : pose0;
    const ox = 2, oy = 3;
    const sheen = Math.floor((t / N) * 36) - 2;
    drawMask(rows, ox, oy, sheen);

    if (t >= 10 && t <= 14) {
      ctx.fillStyle = PAL.W;
      ctx.fillRect(19, 4, 1, 1);
      if (t >= 11 && t <= 13) {
        ctx.fillRect(18, 4, 1, 1);
        ctx.fillRect(20, 4, 1, 1);
        ctx.fillRect(19, 3, 1, 1);
        ctx.fillRect(19, 5, 1, 1);
      }
    }
    return canvas;
  };
})();
return tool_wrench_silver_8bit;
},
function(){
const tool_screwdriver_red_8bit = (() => {
  // 赤いドライバー 12fps・32コマ
  const S = 24, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#1d131a",
    d: "#8a1626",
    r: "#e02d38",
    l: "#ff665e",
    H: "#ffbab0",
    c: "#451f2b",
    a: "#50607e",
    m: "#92a5c7",
    W: "#f5f9ff"
  };

  // 太めで可愛い赤い溝入りグリップ＋銀色のプラス先端
  const shape = [
    "...............KKK",
    "..............KmWK",
    ".............KaWmK",
    "............KaWmK.",
    "...........KaWmK..",
    "..........KaWmK...",
    ".........KaWmK....",
    "........KaWmK.....",
    "......KKaWmK......",
    ".....KlrrccK......",
    "....KlHrrdcK......",
    "...KlHrrldK.......",
    "..KlHrrldK........",
    ".KlHrrldK.........",
    "KlHrrldK..........",
    "KrldddK...........",
    "KddddK............",
    ".KKKK............."
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const ox = 3, oy = 3;
    const spinPhase = Math.floor(t / 4) % 4;
    const glint = Math.floor((t % 16) * 1.4) - 2;

    for (let j = 0; j < shape.length; j++) {
      const row = shape[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (j >= 10 && j <= 15 && (ch === "r" || ch === "l" || ch === "H")) {
          const band = (i - j + spinPhase + 16) % 4;
          if (band === 0) ch = "H";
          else if (band === 1) ch = "l";
          else if (band === 2) ch = "r";
          else ch = "d";
        }
        if (j <= 8 && (ch === "m" || ch === "W" || ch === "a")) {
          const pos = (i + (8 - j)) - (glint + 8);
          if (pos === 0 || pos === 1) ch = "W";
        }
        const x = ox + i, y = oy + j;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    const tipX = 20, tipY = 4;
    if (t >= 8 && t <= 12) {
      ctx.fillStyle = PAL.W;
      ctx.fillRect(tipX, tipY - 1, 1, 1);
      ctx.fillRect(tipX + 1, tipY, 1, 1);
      if (t >= 9 && t <= 11) {
        ctx.fillRect(tipX - 1, tipY - 1, 1, 1);
        ctx.fillRect(tipX + 1, tipY - 2, 1, 1);
      }
    }
    if (t >= 24 && t <= 28) {
      ctx.fillStyle = PAL.W;
      ctx.fillRect(8, 13, 1, 1);
      ctx.fillRect(9, 12, 1, 1);
    }

    return canvas;
  };
})();
return tool_screwdriver_red_8bit;
},
function(){
const tool_paint_bucket_8bit = (() => {
  // 青いペンキ缶 12fps・36コマ
  const S = 24, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#161a2c",
    b: "#164b9e",
    B: "#2d8cf0",
    c: "#7dd8ff",
    W: "#f4fbff",
    d: "#566580",
    m: "#99a9c4",
    l: "#d2dff2",
    r: "#9c1d2e",
    R: "#e33842",
    p: "#ff867a",
    G: "#8c6f4a",
    g: "#d9c298"
  };

  // 滑らかな青いペンキ垂れの銀缶＋赤い柄の刷毛
  const base = [
    "....KKKKKK......KK..",
    "..KKcBBBBcKK...KRpK.",
    ".KcBWWBBBBccK..KRpK.",
    "KBBBBBBBBBBbBK.KrRK.",
    "KBBBBcBBccBBbK.KrRK.",
    "KBBBBBBBBBBbbK.KrRK.",
    "KBBbBKKBBBBbKK.KRRK.",
    "KlBBK..KBBBKmK.KmmK.",
    "KlmmK..KBBBKmK.KgGK.",
    "KlmmmK..KKKmmKKgGBBK",
    "KlmmmmmmmmmdmKKGBBbK",
    "KlmmmmmmmmmdmKKBBBbK",
    "KmmmmmmmmmmddK.KKKK.",
    "KmmmmmmmmmdddK......",
    ".KdmmmmmmdddK.......",
    "..KKKKKKKKKK........"
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const ox = 2, oy = 4;
    const sway = Math.round(Math.sin((t / N) * Math.PI * 2) * 0.6);

    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        let dx = 0;
        if (i >= 15 && j <= 6) dx = sway;
        if (j === 2 && i >= 3 && i <= 11) {
          const w = (i + Math.floor(t / 3)) % 9;
          if (w === 0 || w === 1) ch = "W";
          else if (w === 2) ch = "c";
        }
        const x = ox + i + dx;
        const y = oy + j;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // 中央の青いペンキ雫がぽたりと艶めき落ちる
    const phase = t % 18;
    const dropX = ox + 9;
    if (phase <= 6) {
      ctx.fillStyle = PAL.K;
      ctx.fillRect(dropX - 1, oy + 9, 1, 1);
      ctx.fillRect(dropX + 1, oy + 9, 1, 1);
      ctx.fillRect(dropX, oy + 10, 1, 1);
      ctx.fillStyle = PAL.B;
      ctx.fillRect(dropX, oy + 9, 1, 1);
      if (phase >= 4) {
        ctx.fillStyle = PAL.c;
        ctx.fillRect(dropX, oy + 8, 1, 1);
      }
    } else if (phase <= 13) {
      const fall = phase - 7;
      const dy = oy + 9 + Math.min(fall, 5);
      ctx.fillStyle = PAL.K;
      ctx.fillRect(dropX - 1, dy, 1, 1);
      ctx.fillRect(dropX + 1, dy, 1, 1);
      ctx.fillRect(dropX, dy + 1, 1, 1);
      ctx.fillStyle = PAL.B;
      ctx.fillRect(dropX, dy, 1, 1);
      ctx.fillStyle = PAL.W;
      ctx.fillRect(dropX, dy - 1, 1, 1);
    }

    if (t >= 10 && t <= 14) {
      ctx.fillStyle = PAL.W;
      ctx.fillRect(ox + 2, oy + 10, 1, 1);
      ctx.fillRect(ox + 2, oy + 11, 1, 1);
    }

    return canvas;
  };
})();
return tool_paint_bucket_8bit;
},
function(){
const tool_feather_quill_8bit = (() => {
  // 羽ペンとインク瓶 12fps・36コマ
  const S = 24, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#16192b",
    I: "#122359",
    i: "#2248a3",
    c: "#5ca6f2",
    g: "#b8d7f5",
    G: "#738db8",
    W: "#ffffff",
    f: "#c3d0e6",
    F: "#edf3fc",
    s: "#7d90b3",
    n: "#445170"
  };

  // インク瓶本体（左下・固定）
  const bottle = [
    "...KKKKK...",
    "..KgnWngK..",
    "...KnGnK...",
    ".KKgggggKK.",
    "KgWWgggGgGK",
    "KgWgccccgGK",
    "KgWciiiiIGK",
    "KgWiiiiIIGK",
    "KgWIIIIIIGK",
    "KGGIIIIIIGK",
    ".KKKKKKKKK."
  ];

  // 羽ペンの穂先3ポーズ（そよ風でふわりと揺れる）
  const featherMid = [
    "......KKK",
    "....KKWWK",
    "...KWWFFK",
    "..KWWFfFK",
    ".KWFffFK.",
    ".KWsFFK..",
    "KWsffK...",
    "KsKKK....",
    "K........"
  ];

  const featherLeft = [
    ".....KKK.",
    "...KKWWK.",
    "..KWWFFK.",
    "..KWFfFK.",
    ".KWFffFK.",
    ".KWsFFK..",
    "KWsffK...",
    "KsKKK....",
    "K........"
  ];

  const featherRight = [
    ".......KKK",
    ".....KKWWK",
    "...KKWWFFK",
    "..KWWFfFK.",
    ".KWFffFK..",
    ".KWsFFK...",
    "KWsffK....",
    "KsKKK.....",
    "K........."
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    const sway = Math.sin((t / N) * Math.PI * 2);
    const plume = sway > 0.45 ? featherRight : sway < -0.45 ? featherLeft : featherMid;
    const fx = 10;
    const fy = 2;

    // 先に羽ペンを描く
    for (let j = 0; j < plume.length; j++) {
      const row = plume[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = fx + i, y = fy + j;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    // 軸を瓶口までつなぐ
    ctx.fillStyle = PAL.K;
    ctx.fillRect(10, 9, 1, 1);
    ctx.fillRect(9, 10, 1, 1);
    ctx.fillStyle = PAL.s;
    ctx.fillRect(10, 10, 1, 1);
    ctx.fillStyle = PAL.K;
    ctx.fillRect(11, 10, 1, 1);

    // 瓶を手前に描く
    const bx = 3, by = 10;
    for (let j = 0; j < bottle.length; j++) {
      const row = bottle[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // インク水面のさざなみ表現
        if (j === 5 && i >= 3 && i <= 7) {
          const wave = Math.round(Math.sin((t / N) * Math.PI * 4 + i * 0.9));
          if (wave > 0) ch = "c";
          else ch = "i";
        }
        const x = bx + i, y = by + j;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // 羽先の小さな光きらめき
    if (t >= 12 && t <= 16) {
      ctx.fillStyle = PAL.W;
      const sx = plume === featherRight ? 18 : plume === featherLeft ? 16 : 17;
      ctx.fillRect(sx, 2, 1, 1);
      if (t >= 13 && t <= 15) {
        ctx.fillRect(sx, 1, 1, 1);
        ctx.fillRect(sx + 1, 2, 1, 1);
      }
    }

    // 瓶口に挿さった羽の根元を重ねる
    ctx.fillStyle = PAL.W;
    ctx.fillRect(9, 10, 1, 1);
    ctx.fillStyle = PAL.s;
    ctx.fillRect(8, 11, 1, 1);

    return canvas;
  };
})();
return tool_feather_quill_8bit;
},
function(){
const ui_home_solid_8bit = (() => {
  // ホーム家アイコン 12fps・24コマ
  const S = 24, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#161b2e",
    b: "#1a4e9e",
    B: "#338be8",
    c: "#7fd4ff",
    W: "#ffffff",
    w: "#fff6e6",
    s: "#d9c9b4",
    d: "#6e3d21",
    m: "#a86230",
    y: "#ffbe33",
    Y: "#fff2a1",
    a: "#8a9ab5"
  };

  const roof = [
    "........KK........",
    "......KKccKK......",
    "....KKccWWBcKK....",
    "...KccBBBBBBBcK...",
    "..KcBBBBBBBBBBbK..",
    ".KcBBBBBBBBBBBBbK.",
    "KbbbbbbbbbbbbbbbbK",
    "KKKKKKKKKKKKKKKKKK"
  ];

  const house = [
    ".KwwwwwwwwwwwwsK.",
    ".KwwwwwwwwwwwwsK.",
    ".KwwwwKKKKwwwwsK.",
    ".KwwwKmyymKwwwsK.",
    ".KwwwKmYYmKwwwsK.",
    ".KwwwKmmmmKwwwsK.",
    ".KwwwKmmKmKwwwsK.",
    ".KwwwKmmmmKwwwsK.",
    ".KsssKmmmmKssssK.",
    ".KaaaKKKKKKaaaaK.",
    ".KKKKKKKKKKKKKKK."
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);

    const hop = t >= 4 && t <= 9 ? -1 : 0;
    const warm = Math.sin((t / N) * Math.PI * 2) > -0.15;
    const sheen = Math.floor((t / N) * 24);

    // 屋根が弾んだ時も壁上端の隙間を見せないよう裏当て
    if (hop === -1) {
      ctx.fillStyle = PAL.K;
      ctx.fillRect(4, 9, 15, 1);
      ctx.fillStyle = PAL.s;
      ctx.fillRect(5, 9, 13, 1);
    }

    for (let j = 0; j < house.length; j++) {
      const row = house[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (ch === "Y" || ch === "y") {
          ch = warm ? ch : "y";
        }
        const x = 3 + i;
        const y = 10 + j;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    for (let j = 0; j < roof.length; j++) {
      const row = roof[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if ((ch === "B" || ch === "c") && Math.abs((i + j) - sheen) === 0) {
          ch = "W";
        }
        const x = 3 + i;
        const y = 3 + j + hop;
        if (x < 1 || x > S - 2 || y < 1 || y > S - 2) continue;
        ctx.fillStyle = PAL[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    if (warm) {
      ctx.fillStyle = PAL.W;
      ctx.fillRect(10, 14, 1, 1);
      ctx.fillRect(11, 14, 1, 1);
    }

    return canvas;
  };
})();
return ui_home_solid_8bit;
},
function(){
const ui_settings_sliders_8bit = (() => {
  // 詳細設定スライダー 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    K: "#161b2e",
    t: "#2b3650",
    T: "#506182",
    b: "#1a52a8",
    B: "#338cf0",
    c: "#84d6ff",
    a: "#1f3c6e",
    l: "#d4ecff",
    W: "#ffffff"
  };

  function px(x, y, c) {
    if (x < 1 || x > S - 2 || y < 1 || y > S - 2) return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function drawBar(yCenter, knobX) {
    const x0 = 2, x1 = 21;
    // 外枠の濃い輪郭（角丸）
    for (let x = x0 + 1; x <= x1 - 1; x++) {
      px(x, yCenter - 1, "K");
      px(x, yCenter + 2, "K");
    }
    px(x0, yCenter, "K");
    px(x0, yCenter + 1, "K");
    px(x1, yCenter, "K");
    px(x1, yCenter + 1, "K");

    // 左側はアクティブな青、右側は暗いグレー
    for (let x = x0 + 1; x <= x1 - 1; x++) {
      if (x <= knobX) {
        px(x, yCenter, "c");
        px(x, yCenter + 1, "B");
      } else {
        px(x, yCenter, "T");
        px(x, yCenter + 1, "t");
      }
    }

    // 丸い青いツマミ（上下にはみ出す5x6角丸）
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 3; dy++) {
        const corner = Math.abs(dx) === 2 && (dy === -2 || dy === 3);
        if (corner) continue;
        const edge = Math.abs(dx) === 2 || dy === -2 || dy === 3 || (Math.abs(dx) === 1 && (dy === -1 || dy === 2));
        let col = "B";
        if (Math.abs(dx) === 2 || dy === -2 || dy === 3) col = "K";
        else if (dx === -1 && dy === -1) col = "W";
        else if (dx === 0 && dy === -1) col = "l";
        else if (dx === -1 && dy === 0) col = "l";
        else if (dx === 1 && dy >= 1) col = "b";
        else if (dy === 2) col = "b";
        else if (edge) col = "B";
        px(knobX + dx, yCenter + dy, col);
      }
    }
    // ツマミ左上の一番明るい丸艶
    px(knobX - 1, yCenter - 1, "W");
    px(knobX, yCenter, "c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const ang = (t / N) * Math.PI * 2;
    const k1 = 11 + Math.round(Math.sin(ang) * 5.2);
    const k2 = 11 + Math.round(Math.sin(ang + 2.2) * 5.2);
    const k3 = 11 + Math.round(Math.sin(ang + 4.3) * 5.2);

    drawBar(5, k1);
    drawBar(11, k2);
    drawBar(17, k3);
    return canvas;
  };
})();
return ui_settings_sliders_8bit;
}
]);
