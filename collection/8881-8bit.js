window.pixelBatch("8881-8bit",[
function(){
const tool_silver_key_8bit = (() => {
  // 銀の鍵 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    d: "#465578",
    m: "#7a90b5",
    l: "#b6cbed",
    w: "#eaf4ff",
    W: "#ffffff",
    b: "#78c8f5",
    y: "#fff2a6"
  };

  // 18x18 キー本体（楕円持ち手＋内穴＋段付きカラー＋三段の歯）
  const KEY = [
    ".llwwl............",
    "lwWWwlm...........",
    "lw...wmd..........",
    "lw...wmd..........",
    "lm...bmd..........",
    "dmmdlwmd..........",
    ".ddmmWWm..........",
    "...ddmWwl.........",
    ".....mWwl.........",
    "......mWwl........",
    ".......mWwl.......",
    ".......bmWwl......",
    "......bmdmWwl.....",
    ".....dd..bmWwl....",
    "..........dmWwl...",
    ".........bmdmWwl..",
    "........bmd..mWl..",
    ".......ddd...dll.."
  ];

  function drawKey(f) {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const bob = (f >= 10 && f <= 26) ? -1 : 0;
    const sheen = -2 + (f / N) * 28;

    const put = (x, y, c) => {
      if (x >= 3 && y >= 2 && x <= S - 4 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const ox = 3, oy = 4 + bob;
    for (let j = 0; j < KEY.length; j++) {
      const row = KEY[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = ox + i, y = oy + j;
        const u = i + j;
        let col = PAL[ch];
        const dist = Math.abs(u - sheen);
        if (dist < 1.8) col = PAL.W;
        else if (dist < 3.4 && (ch === "l" || ch === "w" || ch === "m")) col = PAL.w;
        put(x, y, col);
      }
    }

    // 4近傍の濃い暗色アウトライン（持ち手の内穴にも輪郭を入れる）
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 光沢の通過に合わせた4芒星きらめき（20px幅・高さ内に収める）
    const star = (cx, cy, r, tint) => {
      cy += bob;
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) out[y * S + x] = c;
      };
      set(cx, cy, PAL.W);
      if (r >= 1) {
        set(cx - 1, cy, tint); set(cx + 1, cy, tint);
        set(cx, cy - 1, tint); set(cx, cy + 1, tint);
      }
    };
    if (f >= 4 && f <= 12) star(4, 4, (f >= 7 && f <= 9) ? 1 : 0, PAL.b);
    if (f >= 15 && f <= 23) star(14, 9, (f >= 18 && f <= 20) ? 1 : 0, PAL.y);
    if (f >= 24 && f <= 33) star(19, 17, (f >= 27 && f <= 30) ? 1 : 0, PAL.b);

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    drawKey(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_silver_key_8bit;
},
function(){
const tool_scroll_magic_8bit = (() => {
  // 魔法の巻物 12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    p: "#fff3d6",
    P: "#efd3a2",
    s: "#cca066",
    d: "#9c6e40",
    w: "#b86b3a",
    W: "#6e3821",
    g: "#f7cd46",
    G: "#b87a1c",
    r: "#d9434b",
    R: "#8c2030",
    b: "#245bc2",
    c: "#45aaff",
    a: "#a3ebff",
    h: "#f2fdff"
  };

  // 幅18（輪郭込み20px = 83.3%）
  const ROLL = [
    ".gWPPPPPPPPPPPPWg.",
    "gGwpPPPPPPPPPPpwGg",
    ".gWssssssssssssWg."
  ];

  const PAPER_A = [
    "ssPPPPPPPPPs",
    "sPpppppppPPs",
    "sPpppppppPPs",
    "sPPpppppPPPs",
    "sPPpppppPPPs",
    "sPPpppppPPPs",
    "sPPpppppPPs.",
    ".sPPPPPPPPs.",
    "sPPPPPPPPPPs",
    "sPPPPPPPPPPs",
    "ssPPPPPPPPsR"
  ];

  const PAPER_B = [
    ".sPPPPPPPPPPs",
    ".sPpppppppPPs",
    "sPPpppppppPPs",
    "sPPpppppPPPs.",
    "sPPpppppPPPs.",
    "sPPpppppPPPs.",
    "sPPpppppPPPs.",
    "sPPPPPPPPPPs.",
    "ssPPPPPPPPPs.",
    ".sPPPPPPPPPsR",
    ".ssPPPPPPss.."
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const ph = (f / N) * Math.PI * 2;
    const breath = Math.round(Math.sin(ph) * 0.7);
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const sway = Math.sin(ph) > 0.25 ? 1 : 0;

    const topY = 4 - breath;
    const botY = 17 + breath;

    // 羊皮紙本体
    const rows = sway ? PAPER_B : PAPER_A;
    for (let j = 0; j < botY - topY - 1; j++) {
      const row = rows[Math.min(j, rows.length - 1)];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        if (j === 0 || j === 1) c = j === 0 ? PAL.d : PAL.s;
        put(6 + i, topY + 2 + j, c);
      }
    }

    // 垂れた赤い紐
    const ribShift = Math.sin(ph) > 0.35 ? 1 : 0;
    put(17, 14, PAL.R);
    put(17 + ribShift, 15, PAL.r);
    put(18, 16, PAL.r);
    put(18, 17, PAL.R);

    // 上下の巻きロールと木の軸・真鍮キャップ
    const paintRoll = (ry, isTop) => {
      for (let j = 0; j < ROLL.length; j++) {
        const row = ROLL[j];
        for (let i = 0; i < row.length; i++) {
          const ch = row[i];
          if (ch === ".") continue;
          let c = PAL[ch];
          if (!isTop && j === 0 && i >= 3 && i <= 14) c = PAL.p;
          put(3 + i, ry + j, c);
        }
      }
    };
    paintRoll(topY, true);
    paintRoll(botY, false);

    // 青い魔法紋様（中央ダイヤ＆リング、脈動発光）
    const cx = 11, cy = 12;
    const hi = glow > 0.68 ? PAL.h : glow > 0.32 ? PAL.a : PAL.c;
    const mid = glow > 0.6 ? PAL.a : glow > 0.25 ? PAL.c : PAL.b;
    const dim = glow > 0.45 ? PAL.c : PAL.b;

    const ring = [
      [-1, -3], [0, -3], [1, -3],
      [-2, -2], [2, -2],
      [-3, -1], [3, -1],
      [-3, 0], [3, 0],
      [-3, 1], [3, 1],
      [-2, 2], [2, 2],
      [-1, 3], [0, 3], [1, 3]
    ];
    for (const [dx, dy] of ring) put(cx + dx, cy + dy, dim);

    const star = [[0, -2], [-2, 0], [2, 0], [0, 2]];
    for (const [dx, dy] of star) put(cx + dx, cy + dy, mid);
    put(cx - 1, cy, mid); put(cx + 1, cy, mid);
    put(cx, cy - 1, mid); put(cx, cy + 1, mid);
    put(cx, cy, hi);

    if (glow > 0.4) {
      put(cx - 2, cy - 2, hi); put(cx + 2, cy - 2, mid);
      put(cx - 2, cy + 2, mid); put(cx + 2, cy + 2, hi);
    }

    // 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 浮かぶ青い魔法の粒
    const motes = [
      { bx: 8, off: 0.0 },
      { bx: 15, off: 0.36 },
      { bx: 11, off: 0.68 }
    ];
    for (const mt of motes) {
      const life = ((f / N) + mt.off) % 1;
      const mx = Math.round(mt.bx + Math.sin(life * Math.PI * 2) * 1.1);
      const my = Math.round(13 - life * 10);
      if (my >= 2 && my <= 20) out[my * S + mx] = life < 0.5 ? PAL.h : PAL.a;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_scroll_magic_8bit;
},
function(){
const tool_wooden_chest_8bit = (() => {
  // 木の宝箱 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    o: "#e39b56",
    O: "#b86832",
    d: "#824120",
    D: "#522518",
    i: "#b5c6e0",
    I: "#687899",
    s: "#3e4661",
    g: "#fff08c",
    G: "#f0be30",
    y: "#b06e14",
    L: "#fffbd1",
    l: "#ffd540",
    k: K
  };

  // 幅16（輪郭＋揺れ込み20px = 83.3%）
  const LID = [
    ".sIooIIooIIooIs.",
    "sIiooIIOOOIIooIs",
    "sIOOOIIOOOIIOOOs",
    "sIdddIIDDDIIOOds",
    "sIOOOIIOOOIIOOOs",
    "ssssssssssssssss"
  ];

  const BODY = [
    "sIOOOIIOOOIIOdDs",
    "sIdddIIDDDIIOdDs",
    "sIOOOIIOOOIIOdDs",
    "sIOOOIIOOOIIODDs",
    "sIdddIIDDDIIODDs",
    "sIDDDssDDDssDDDs",
    ".ssssssssssssss."
  ];

  const LOCK = [
    "gGGy",
    "Gkky",
    "Gkky",
    "yGGy"
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    // カタカタ弾む蓋の開閉リズム
    let lift = 0, jx = 0, beam = 0;
    if (f >= 6 && f <= 9) { lift = 1; jx = f % 2 === 0 ? -1 : 1; beam = 1; }
    else if (f >= 10 && f <= 20) { lift = 2; jx = (f === 13 || f === 17) ? 1 : (f === 15 ? -1 : 0); beam = 2; }
    else if (f >= 21 && f <= 24) { lift = 1; beam = 1; }

    const bx = 4, by = 13;

    // 1. 下箱本体
    for (let j = 0; j < BODY.length; j++) {
      const row = BODY[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        if (i >= 12 && j < 5) c = (j === 1 || j === 4) ? PAL.D : PAL.d;
        put(bx + i, by + j, c);
      }
    }

    // 2. 隙間から溢れる黄金の光
    if (lift > 0) {
      for (let y = by - lift; y < by + 1; y++) {
        for (let x = bx + 1; x <= bx + 14; x++) {
          const dist = Math.abs(x - 11.5);
          put(x, y, dist < 3.5 ? PAL.L : PAL.l);
        }
      }
    }

    // 3. 丸蓋
    const ly = 7 - lift;
    for (let j = 0; j < LID.length; j++) {
      const row = LID[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        if (i >= 12 && j < 5 && ch !== "s" && ch !== "I") c = j < 2 ? PAL.O : PAL.d;
        put(bx + i + jx, ly + j, c);
      }
    }

    // 4. 正面中央の真鍮錠前（鍵穴つき）
    const lockX = 10 + (jx > 0 ? 1 : 0);
    const lockY = 12 - (lift > 0 ? 1 : 0);
    for (let j = 0; j < LOCK.length; j++) {
      for (let i = 0; i < LOCK[j].length; i++) {
        put(lockX + i, lockY + j, PAL[LOCK[j][i]]);
      }
    }
    put(11, lockY - 1, PAL.i);
    put(12, lockY - 1, PAL.I);

    // 5. 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 6. 漏れ出る光の筋ときらめき星
    const spark = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) out[y * S + x] = c;
    };
    if (beam >= 1) {
      spark(6, 5 - (beam - 1), PAL.l);
      spark(17, 5 - (beam - 1), PAL.l);
    }
    if (beam >= 2) {
      spark(11, 3, PAL.L);
      spark(10, 3, PAL.l); spark(12, 3, PAL.l);
      spark(11, 2, PAL.l); spark(11, 4, PAL.l);
      spark(2, 10, PAL.l);
      spark(21, 10, PAL.l);
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_wooden_chest_8bit;
},
function(){
const tool_iron_pickaxe_8bit = (() => {
  // 鉄のつるはし 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    i: "#dceaff",
    W: "#ffffff",
    m: "#8ea6c9",
    s: "#526382",
    d: "#313b54",
    w: "#e09c5a",
    o: "#a86130",
    O: "#6e381e",
    l: "#59353c",
    y: "#fff2a0"
  };

  // 通常姿勢（左下→右上、両側が尖った鋼鉄ヘッド）
  const POSE_MID = [
    ".....iiiiii.........",
    "....iiWWWWmm........",
    ".....dddmmWms.......",
    ".........mmWWm......",
    "..........sowWm.....",
    "..........oOswWm....",
    ".........oO..dWm....",
    "........oO....mWs...",
    ".......oO.....mWs...",
    "......oO......dds...",
    ".....oO........s....",
    "....lO..............",
    "...lO...............",
    "..lO................",
    ".wO.................",
    ".O.................."
  ];

  // 振りかぶり姿勢（やや左上に傾く）
  const POSE_UP = [
    "...iiiiii...........",
    "..iiWWWWmm..........",
    "...dddmmWms.........",
    ".......mmWWm........",
    "........oowWm.......",
    "........oOswWm......",
    ".......oO..dWm......",
    "......oO....mWs.....",
    "......oO....dds.....",
    ".....oO......s......",
    ".....oO.............",
    "....lO..............",
    "...lO...............",
    "..lO................",
    "..wO................",
    "..O................."
  ];

  // 振り下ろし姿勢（やや右下に傾き力強く光る）
  const POSE_DOWN = [
    ".......iiiiii.......",
    "......iiWWWWmm......",
    ".......dddmmWms.....",
    "...........mmWWm....",
    "...........sowWm....",
    "..........oO.dWWm...",
    ".........oO...dWm...",
    "........oO.....mWs..",
    ".......oO......mWs..",
    "......oO.......dds..",
    ".....oO.........s...",
    "....lO..............",
    "...lO...............",
    "..lO................",
    ".wO.................",
    ".O.................."
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    let pose = POSE_MID, ox = 2, oy = 4;
    if (f >= 4 && f <= 13) { pose = POSE_UP; ox = 2; oy = 3; }
    else if (f >= 16 && f <= 23) { pose = POSE_DOWN; ox = 2; oy = 5; }

    const sheen = (f / N) * 20;
    for (let j = 0; j < pose.length; j++) {
      const row = pose[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        // 鋼鉄の刃先を滑らかに走る光沢
        if ((ch === "i" || ch === "m" || ch === "W") && Math.abs((i + j * 0.6) - sheen) < 2.2) {
          c = PAL.W;
        }
        put(ox + i, oy + j, c);
      }
    }

    // 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 振り下ろし瞬間の先端きらめき & スピードライン
    const dot = (x, y, c) => {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    };
    if (f >= 17 && f <= 24) {
      const sx = 19, sy = 14;
      dot(sx, sy, PAL.W);
      dot(sx - 1, sy, PAL.y); dot(sx + 1, sy, PAL.y);
      dot(sx, sy - 1, PAL.y); dot(sx, sy + 1, PAL.y);
    }
    if (f >= 15 && f <= 18) {
      dot(19, 6, PAL.i);
      dot(20, 8, PAL.m);
      dot(21, 10, PAL.i);
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_iron_pickaxe_8bit;
},
function(){
const tool_wood_torch_8bit = (() => {
  // 木のたいまつ 12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    r: "#c92818",
    o: "#ff7218",
    y: "#ffc92b",
    Y: "#fff47a",
    W: "#fffde8",
    c: "#b3835c",
    C: "#754d38",
    s: "#472c24",
    i: "#7b89a8",
    I: "#474f69",
    w: "#cf8342",
    d: "#914f2a",
    D: "#572b19"
  };

  // 太い木の柄＋巻いた布＋鉄バンド（x=7, y=10基準）
  const HANDLE = [
    ".cCCCc...",
    ".CCcCs...",
    "..iII....",
    "..wdD....",
    "..wdD....",
    "..wdD....",
    "..wDD....",
    ".wdD.....",
    ".wDD.....",
    ".dDD.....",
    ".DDD....."
  ];

  // 4パターンのゆらゆら炎（幅9px、高さ8px）
  const FLAMES = [
    [
      "....r....",
      "...ror...",
      "..royor..",
      "..oYyor..",
      ".roYWyor.",
      ".roYWWor.",
      ".rroYYor.",
      "..rroor.."
    ],
    [
      "...r.....",
      "...or....",
      "..royr...",
      ".royyor..",
      ".roYWyor.",
      ".roYWWor.",
      ".rroYYor.",
      "..rroor.."
    ],
    [
      ".....r...",
      "....or...",
      "...royr..",
      "..royyor.",
      ".roYWyor.",
      ".roYWWor.",
      ".rroYYor.",
      "..rroor.."
    ],
    [
      "....r....",
      "...or....",
      "..roor...",
      ".royYor..",
      ".roYWyor.",
      ".roYWYor.",
      ".rroYYor.",
      "..rroor.."
    ]
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    // 炎（先に描画して布が下に重なるようにする）
    const flameIdx = Math.floor(f / 4) % 4;
    const fl = FLAMES[flameIdx];
    const tall = (f % 8 < 4) ? 0 : -1;
    for (let j = 0; j < fl.length; j++) {
      const row = fl[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        put(7 + i, 3 + tall + j, PAL[ch]);
      }
    }

    // 巻いた布＋鉄輪＋木柄
    for (let j = 0; j < HANDLE.length; j++) {
      const row = HANDLE[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        // 炎の明るさが布上面と柄の上部に照り返す
        if (j === 0 && ch === "c" && (f % 8 < 4)) c = PAL.o;
        put(8 + i, 10 + j, c);
      }
    }

    // 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 舞い上がる火の粉
    const sparks = [
      { bx: 8, off: 0.0 },
      { bx: 14, off: 0.35 },
      { bx: 11, off: 0.65 }
    ];
    for (const sp of sparks) {
      const life = ((f / N) + sp.off) % 1;
      const sx = Math.round(sp.bx + Math.sin(life * Math.PI * 2 + sp.off * 6) * 1.6);
      const sy = Math.round(7 - life * 5.5);
      if (sy >= 1 && sy <= 9) out[sy * S + sx] = life < 0.45 ? PAL.Y : PAL.o;
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_wood_torch_8bit;
},
function(){
const tool_camp_lantern_8bit = (() => {
  // キャンプランタン 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    R: "#ff8c6b",
    r: "#d9342e",
    d: "#8f1b24",
    D: "#5c111b",
    m: "#c7d6ed",
    M: "#6b7896",
    g: "#d9f0ff",
    W: "#fffde8",
    y: "#ffe46b",
    o: "#ff9b24",
    a: "#c95b16"
  };

  const BODY = [
    "......mM......",
    "....rRrrRd....",
    "..rRRRRrrdd...",
    ".rRRRrrddddD..",
    ".dDDDDDDDDDD..",
    "rR.gaaoyaa.rd.",
    "rR.gWoYYoa.rd.",
    "rR.gWoYWWo.rd.",
    "rR.aaooYYa.rd.",
    "rR.dMMMMMd.rd.",
    ".rRRRrrrdddd..",
    ".rRRRRrrrddD..",
    ".rRRMrrrmddD..",
    ".dDDDDDDDDDD.."
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const ph = (f / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const sway = Math.round(Math.sin(ph) * 0.8);

    // 1. 揺れるワイヤーハンドル
    const hPts = [
      [7, 6], [7, 5], [8 + sway, 4], [9 + sway, 3],
      [10 + sway, 3], [11 + sway, 3], [12 + sway, 3], [13 + sway, 3],
      [14 + sway, 4], [15, 5], [15, 6]
    ];
    for (const [hx, hy] of hPts) put(hx, hy, hx < 11 ? PAL.m : PAL.M);

    // 2. ランタン本体
    const ox = 5, oy = 7;
    for (let j = 0; j < BODY.length; j++) {
      const row = BODY[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        // しずく型の炎が温かく脈打つ
        if (j >= 5 && j <= 8 && i >= 4 && i <= 9) {
          if (ch === "Y") c = pulse > 0.4 ? PAL.W : PAL.y;
          else if (ch === "y") c = pulse > 0.5 ? PAL.y : PAL.o;
          else if (ch === "o") c = pulse > 0.62 ? PAL.y : PAL.o;
          else if (ch === "a") c = pulse > 0.72 ? PAL.o : PAL.a;
        }
        if (j === 3 && i >= 4 && i <= 9 && pulse > 0.55) c = PAL.R;
        put(ox + i, oy + j, c);
      }
    }

    // 3. 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 4. 脈動ピーク時の温かな光の粒
    if (pulse > 0.65) {
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) out[y * S + x] = c;
      };
      set(3, 13, PAL.y);
      set(20, 14, PAL.y);
      if (pulse > 0.85) set(3, 15, PAL.o);
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_camp_lantern_8bit;
},
function(){
const tool_coin_pouch_8bit = (() => {
  // 金貨の巾着 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    L: "#e8a566",
    l: "#c4753d",
    b: "#944d28",
    d: "#632e1a",
    s: "#fff0b0",
    S: "#d99d3b",
    G: "#ffe85c",
    g: "#f0b424",
    y: "#b06e12",
    W: "#ffffff"
  };

  // 袋から覗く金貨
  const TOP_COINS = [
    "...gGg...",
    "..gGWGg..",
    "..gGGGg..",
    ".gGy.gGg."
  ];

  // ふっくら革巾着＋縛り紐（結び目がくっきり読めるよう明暗を強化）
  const POUCH = [
    "..llbbdd..",
    "...lbdd...",
    ".sSSSsSS..",
    ".lLLsSsSd.",
    "lLLLLsbbdd",
    "lLLllbbddd",
    "lLllbbbddd",
    "lLllbbbddd",
    ".llbbbddd.",
    "..ddbbbb.."
  ];

  const POUCH_WIDE = [
    "...llbbdd...",
    "....lbdd....",
    "..sSSSsSS...",
    ".lLLLsSsSd..",
    "lLLLLLsbddd.",
    "lLLLllbbddd.",
    "lLLllbbbddd.",
    ".lllbbbdddd.",
    "..ddbbbbdd.."
  ];

  // こぼれた金貨3枚
  const SPILL = [
    ".gGg..",
    "gGWG..",
    "gGgGg.",
    "yGWGg.",
    ".yGGy."
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    // ぽんと弾むバウンス
    let dy = 0, wide = false, tieX = 0;
    if (f >= 4 && f <= 6) { dy = 1; wide = true; tieX = -1; }
    else if (f >= 7 && f <= 11) { dy = f === 9 ? -2 : -1; tieX = 1; }
    else if (f >= 12 && f <= 14) { dy = 1; wide = true; }

    const shine = (f / N) * 18;

    // 1. 口から覗く金貨
    for (let j = 0; j < TOP_COINS.length; j++) {
      const row = TOP_COINS[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        if (Math.abs((i + j) - shine * 0.55) < 1.1) c = PAL.W;
        put(5 + i, 4 + dy + j, c);
      }
    }

    // 2. 革巾着本体
    const pRows = wide ? POUCH_WIDE : POUCH;
    const px = wide ? 3 : 4;
    const py = wide ? 10 : 9 + dy;
    for (let j = 0; j < pRows.length; j++) {
      const row = pRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        put(px + i, py + j, PAL[ch]);
      }
    }
    // 揺れる紐先アクセント
    put(px + (wide ? 8 : 7) + tieX, py + 4, PAL.s);

    // 3. 右下にこぼれた金貨
    const cy = 14 + (dy < 0 ? -1 : 0);
    for (let j = 0; j < SPILL.length; j++) {
      const row = SPILL[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        if (Math.abs((i + j + 8) - shine) < 1.2) c = PAL.W;
        put(14 + i, cy + j, c);
      }
    }

    // 4. 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 5. きらめき星
    const spark = (x, y, c) => {
      if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    };
    if (f >= 7 && f <= 16) {
      spark(13, 3, PAL.W);
      if (f >= 10 && f <= 13) {
        spark(12, 3, PAL.G); spark(14, 3, PAL.G);
        spark(13, 2, PAL.G); spark(13, 4, PAL.G);
      }
    }
    if (f >= 21 && f <= 30) {
      spark(20, 12, PAL.W);
      if (f >= 24 && f <= 27) {
        spark(19, 12, PAL.G); spark(21, 12, PAL.G);
        spark(20, 11, PAL.G); spark(20, 13, PAL.G);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_coin_pouch_8bit;
},
function(){
const tool_compass_classic_8bit = (() => {
  // 丸い方位磁針 12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    B: "#fff099",
    g: "#f2c444",
    G: "#b87e1c",
    d: "#734210",
    W: "#ffffff",
    w: "#eef3fa",
    s: "#bcc7db",
    r: "#f04642",
    R: "#a82028",
    n: "#bcc9de",
    N: "#6e7f9e"
  };

  // 18x19（輪郭込み20x21 = 87.5%）
  const CASE = [
    ".......BBBB.......",
    "......Bg..Gd......",
    ".......BBBB.......",
    "......ggGGdd......",
    "....BBBBggggdd....",
    "..BBggWWWWWWggdd..",
    ".BgWWwwsrRwwwggdd.",
    ".BgWwwwwwwwwwggdd.",
    "BgWWwwwwwwwwwggGdd",
    "BgWwwwwwwwwwwwgGdd",
    "BgWswwwwwwwwwsgGdd",
    "GgWwwwwwwwwwwwGGdd",
    "GgWWwwwwwwwwwGGddd",
    ".GgWwwwwwwwwwGGdd.",
    ".GGwwwwwswwwwGddd.",
    "..GGggwwwwwgGddd..",
    "....GGGGGGdddd....",
    "......dddddd......"
  ];

  // 針の3方向パターン（左揺れ / 真北 / 右揺れ）中心 (12, 13)
  const NEEDLES = {
    mid: [
      [0, -4, PAL.r],
      [-1, -3, PAL.r], [0, -3, PAL.R],
      [-1, -2, PAL.r], [0, -2, PAL.R], [1, -2, PAL.R],
      [-1, -1, PAL.r], [0, -1, PAL.R], [1, -1, PAL.R],
      [-1, 1, PAL.n], [0, 1, PAL.N], [1, 1, PAL.N],
      [-1, 2, PAL.n], [0, 2, PAL.N],
      [0, 3, PAL.n]
    ],
    left: [
      [-1, -4, PAL.r],
      [-2, -3, PAL.r], [-1, -3, PAL.R],
      [-1, -2, PAL.r], [0, -2, PAL.R],
      [-1, -1, PAL.r], [0, -1, PAL.R], [1, -1, PAL.R],
      [-1, 1, PAL.n], [0, 1, PAL.N], [1, 1, PAL.N],
      [0, 2, PAL.n], [1, 2, PAL.N],
      [1, 3, PAL.n]
    ],
    right: [
      [1, -4, PAL.r],
      [1, -3, PAL.r], [2, -3, PAL.R],
      [0, -2, PAL.r], [1, -2, PAL.R],
      [-1, -1, PAL.r], [0, -1, PAL.R], [1, -1, PAL.R],
      [-1, 1, PAL.n], [0, 1, PAL.N], [1, 1, PAL.N],
      [-1, 2, PAL.n], [0, 2, PAL.N],
      [-1, 3, PAL.n]
    ]
  };

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const ox = 3, oy = 3;
    const ph = (f / N) * Math.PI * 2;
    const sheen = Math.sin(ph) * 6;

    // 1. 真鍮ケース＋白い文字盤＋赤い北マーク
    for (let j = 0; j < CASE.length; j++) {
      const row = CASE[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        let c = PAL[ch];
        if (j >= 4 && (ch === "g" || ch === "G") && Math.abs((i - 9) + (j - 10) * 0.5 - sheen) < 1.6) {
          c = PAL.B;
        }
        put(ox + i, oy + j, c);
      }
    }

    // 2. 小刻みに揺れて北を指すダイヤ磁針
    const cx = 12, cy = 13;
    const a = Math.sin(ph * 2) * (0.65 + 0.35 * Math.cos(ph));
    const key = a < -0.35 ? "left" : a > 0.35 ? "right" : "mid";
    for (const [dx, dy, col] of NEEDLES[key]) put(cx + dx, cy + dy, col);

    // 3. 中央の真鍮ピン
    put(cx, cy, PAL.B);
    put(cx - 1, cy, PAL.g);
    put(cx, cy + 1, PAL.d);
    put(cx + 1, cy, PAL.G);

    // 4. 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tool_compass_classic_8bit;
},
function(){
const ui_mail_unread_8bit = (() => {
  // 未読メール 12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#ffffff",
    w: "#edf3fc",
    s: "#bdcae0",
    d: "#7a8ba8",
    R: "#ffd6d1",
    h: "#ff7f70",
    r: "#f03c3c",
    D: "#a81a2c"
  };

  // 幅15（x=3..17。揺れやバッジ込みでも輪郭が 2..21 = 20px = 83.3%）
  const ENV = [
    ".WWWWWWWWWWWWW.",
    "WdWWWWWWWWWWWdW",
    "WwdWWWWWWWWWdsW",
    "WwwdWWWWWWWdsWW",
    "WwwwdWWWWWdswWW",
    "WwwwwdWWWdswsWW",
    "WwwwswdWdswssWW",
    "WwwswwwdwwwssWW",
    "WwswwwwwwwwssWW",
    "WssssssssssssWW",
    ".ddddddddddddd."
  ];

  const BADGE_SM = [
    ".hRh.",
    "hRWrR",
    "hrrrD",
    "rrrrD",
    ".DDD."
  ];

  const BADGE_LG = [
    "..hh..",
    ".hRWh.",
    "hRWrrD",
    "hrrrrD",
    ".rDDD.",
    "..DD.."
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    // 封筒の小さな揺れとジャンプ
    let dx = 0, dy = 0;
    if (f >= 6 && f <= 9) { dx = f % 2 === 0 ? 0 : 1; dy = -1; }
    else if (f >= 10 && f <= 13) { dx = f % 2 === 0 ? 1 : 0; dy = 0; }

    const ex = 3 + dx, ey = 9 + dy;
    for (let j = 0; j < ENV.length; j++) {
      const row = ENV[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        put(ex + i, ey + j, PAL[ch]);
      }
    }

    // 封筒外周に濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 右上の脈打つ赤い丸バッジ
    const ph = (f / N) * Math.PI * 2;
    const big = Math.sin(ph * 2) > 0.25;
    const bRows = big ? BADGE_LG : BADGE_SM;
    const bx = big ? 14 : 15;
    const by = (big ? 4 : 5) + (dy < 0 ? -1 : 0);

    const bg = new Array(S * S).fill("");
    const bm = new Array(S * S).fill(0);
    for (let j = 0; j < bRows.length; j++) {
      const row = bRows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const x = bx + i, y = by + j;
        if (x >= 3 && y >= 3 && x <= S - 4 && y <= S - 4) {
          let c = PAL[ch];
          if (ch === "R") c = big ? PAL.W : PAL.h;
          bg[y * S + x] = c;
          bm[y * S + x] = 1;
        }
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (bm[i]) out[i] = bg[i];
        else if (bm[i - 1] || bm[i + 1] || bm[i - S] || bm[i + S]) out[i] = K;
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_mail_unread_8bit;
},
function(){
const ui_mail_open_8bit = (() => {
  // 開封済みメール 12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const PAL = {
    W: "#ffffff",
    w: "#eef4fc",
    s: "#b9c8de",
    d: "#647696",
    i: "#5c88bf",
    I: "#325687",
    b: "#236cd4",
    c: "#57a8ff",
    B: "#a8d8ff"
  };

  const FLAP = [
    ".......WW.......",
    ".....WWiiWW.....",
    "...WWiiiiiiWW...",
    ".WWiiIIIIIIiiWW."
  ];

  const FRONT = [
    "Www..........wwW",
    "Wwdd........ddwW",
    "Wwwdd......ddwwW",
    "Wwwwdd....ddwwwW",
    "WwswwddddddwwssW",
    "WswswwwwwwwwswsW",
    "WssssssssssssssW",
    ".dddddddddddddd."
  ];

  const draw = (f) => {
    const g = new Array(S * S).fill("");
    const m = new Array(S * S).fill(0);
    const put = (x, y, c) => {
      if (x >= 3 && y >= 2 && x <= S - 4 && y <= S - 3) {
        const i = y * S + x;
        g[i] = c;
        m[i] = 1;
      }
    };

    const ph = (f / N) * Math.PI * 2;
    const slide = 0.5 - 0.5 * Math.cos(ph);
    const lift = Math.round(slide * 3.8);
    const sheenX = 6 + (f / N) * 14;
    const ex = 4;

    // 1. 奥に開いた上フラップ
    const fy = 5 - Math.round(slide * 1.1);
    for (let j = 0; j < FLAP.length; j++) {
      const row = FLAP[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") put(ex + i, fy + j, PAL[ch]);
      }
    }

    // 2. 封筒内部ポケットの濃い青バック
    for (let y = 9; y <= 17; y++) {
      for (let x = ex + 1; x <= ex + 14; x++) {
        put(x, y, y < 12 ? PAL.i : PAL.I);
      }
    }

    // 3. すっと上下スライドする便箋（青い線入り・文字なし）
    const cardTop = 9 - lift;
    for (let y = cardTop; y <= 15; y++) {
      for (let x = ex + 2; x <= ex + 13; x++) {
        let c = (x === ex + 2 || y === cardTop) ? PAL.W : PAL.w;
        if (x === ex + 13) c = PAL.s;
        if (y === cardTop) c = PAL.s;
        if (x > ex + 2 && x < ex + 13 && y > cardTop && Math.abs(x - sheenX) < 1.2) c = PAL.W;
        put(x, y, c);
      }
    }
    const drawLine = (ly, x0, x1, col) => {
      if (ly >= cardTop + 1 && ly <= 14) {
        for (let x = x0; x <= x1; x++) {
          put(x, ly, Math.abs(x - sheenX) < 1.2 ? PAL.B : col);
        }
      }
    };
    drawLine(cardTop + 2, ex + 4, ex + 9, PAL.c);
    drawLine(cardTop + 4, ex + 4, ex + 11, PAL.b);
    drawLine(cardTop + 6, ex + 4, ex + 8, PAL.b);

    // 4. 手前のV字ポケット
    for (let j = 0; j < FRONT.length; j++) {
      const row = FRONT[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") put(ex + i, 12 + j, PAL[ch]);
      }
    }

    // 5. 濃い暗色アウトライン
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) continue;
        if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) out[i] = K;
      }
    }

    // 6. 便箋が開ききった時の小さなきらめき星
    if (slide > 0.72) {
      const set = (x, y, c) => {
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) out[y * S + x] = c;
      };
      set(20, 4, PAL.W);
      if (slide > 0.86) {
        set(19, 4, PAL.B); set(21, 4, PAL.B);
        set(20, 3, PAL.B); set(20, 5, PAL.B);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  };

  return function(frame = 0) {
    draw(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_mail_open_8bit;
}
]);
