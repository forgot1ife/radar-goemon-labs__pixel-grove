window.pixelBatch("7351-8bit",[
function(){
const circular_bar_cart_brass_8bit = (() => {
  // 二段ガラスの真鍮丸型ワゴン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    Y: "#f6cf55",
    B: "#c88e24",
    b: "#8a5614",
    G: "#e2f8ff",
    C: "#8ad0eb",
    c: "#5098bc",
    W: "#463649",
    w: "#9c8698",
    H: "#fff9cc"
  };

  function scene(f) {
    // 車輪がわずかに前後へ転がる動き
    const dx = Math.round(Math.sin((f / N) * Math.PI * 2) * 0.65);
    const ox = 4 + dx;

    art(ox, 2, [
      "....YYYYYYY....",
      "..YYBBBBBBBYY..",
      ".YB.BGGGGGb.BY.",
      ".YBGCCCCCCCGBY.",
      ".YbCCcccccCCbY.",
      ".BYGGGGGGGGGYB.",
      "..BYYYYYYYYYB..",
      ".bB.........Bb.",
      ".bB..BBBBB..Bb.",
      ".bB.BGGGGGB.Bb.",
      ".bBGCCCCCCCGBb.",
      ".bBCCcccccCCBb.",
      ".bBYGGGGGGGYBb.",
      "..BYYYYYYYYYB..",
      ".bB..W...W..Bb.",
      ".bB..w...w..Bb.",
      ".BB.........BB.",
      ".Ww.........wW.",
      ".wW.........Ww."
    ], PAL);

    // 上段・下段ガラス縁のきらり光沢
    const s1 = f % 24;
    if (s1 >= 2 && s1 <= 10) {
      const gx = ox + 3 + s1 - 2;
      if (gx >= ox + 3 && gx <= ox + 11) {
        px(gx, 5, "#ffffff");
        px(gx + 1, 6, "#e8fbff");
      }
    }
    const s2 = (f + 12) % 24;
    if (s2 >= 2 && s2 <= 10) {
      const gx = ox + 3 + s2 - 2;
      if (gx >= ox + 3 && gx <= ox + 11) {
        px(gx, 12, "#ffffff");
        px(gx + 1, 13, "#e8fbff");
      }
    }

    // 真鍮フレームのきらめき
    const gl = f % 18;
    if (gl === 0 || gl === 1) dot(ox + 7, 2, PAL.H);
    if (gl === 9 || gl === 10) dot(ox + 12, 8, PAL.H);
    if (gl === 14) dot(ox + 3, 15, "#ffffff");

    // 小車輪の回転ハイライト
    const spin = Math.floor(f / 6) % 2;
    if (spin === 0) {
      px(ox + 1, 19, "#c4b0bf");
      px(ox + 13, 19, "#c4b0bf");
    } else {
      px(ox + 2, 20, "#c4b0bf");
      px(ox + 12, 20, "#c4b0bf");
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
return circular_bar_cart_brass_8bit;
},
function(){
const chelsea_elastic_boot_8bit = (() => {
  // サイドゴアの黒革チェルシーブーツ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1f1526";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#34304a",
    M: "#504a6e",
    H: "#8885ad",
    W: "#dce4ff",
    S: "#221e33",
    E: "#66617c",
    e: "#2d293e",
    T: "#7b7699"
  };

  function scene(f) {
    // かかとの引き輪がぴょこんと揺れる
    const wag = (f % 16 < 4) ? -1 : (f % 16 >= 8 && f % 16 < 11) ? 1 : 0;
    const tx = 4 + wag;
    px(tx, 3, PAL.T);
    px(tx + 1, 3, PAL.M);
    px(tx, 4, PAL.M);
    px(tx + 1, 4, PAL.L);

    art(4, 5, [
      ".MMLLLLLL.......",
      "MLMeEeEeEL......",
      "MLMeEeEeEL......",
      "MLMeEeEeEL......",
      "MLMeEeEeEML.....",
      "MLMeEeEeEHML....",
      "MLMLeEeELMHML...",
      "MLLMMLLLMLLHML..",
      "MLLLMLLLLMMHHML.",
      "LLLLLLLLLLMMWHML",
      "SSLLLLLLLLLLLLML",
      "SSLLLLLLLLLLLLLL",
      "SSSSSSSSSSSSSSSS",
      "SSSSSS..SSSSSSSS",
      "SSSSS....SSSSSSS"
    ], PAL);

    // つま先の艶がきらりと走る
    const ph = f % 24;
    if (ph < 10) {
      const hx = 12 + Math.floor(ph / 2);
      if (hx <= 17) {
        px(hx, 13, PAL.W);
        px(hx + 1, 14, "#ffffff");
      }
    }
    if (ph === 11 || ph === 12) {
      dot(17, 14, "#ffffff");
      dot(18, 13, "#e4ecff");
    }
    px(11, 5, PAL.H);
    if (f % 24 >= 14 && f % 24 <= 16) dot(6, 5, PAL.W);

    // ゴムパネルの縦リブ伸縮ハイライト
    const stretch = Math.floor(f / 12) % 2;
    if (stretch === 1) {
      px(7, 7, "#7d7796");
      px(9, 8, "#7d7796");
    } else {
      px(8, 7, "#7d7796");
      px(10, 9, "#7d7796");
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
return chelsea_elastic_boot_8bit;
},
function(){
const african_mbira_gourd_8bit = (() => {
  // ひょうたん共鳴器付きの親指楽器　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    H: "#f7cd6a",
    G: "#df9130",
    g: "#b36019",
    d: "#7d3d10",
    D: "#3c1c14",
    B: "#8f4e22",
    b: "#5c2e14",
    T: "#ceddf0",
    t: "#8094b0",
    W: "#ffffff",
    c: "#c99658"
  };

  function scene(f) {
    // 丸みのある飴色のひょうたん共鳴器と木板
    art(3, 3, [
      ".......HHH.......",
      "....HHHGGGggg....",
      "..HHGGGDDGGGggg..",
      ".HGGDDDDDDDDDGgg.",
      ".HGDbbbbbbbbbDgg.",
      "HGGDBBBBBBBBBBGgd",
      "HGGDbbbbbbbbbbDgd",
      "HGGDDDDDDDDDDDDgd",
      "HGgDDDDDDDDDDDDgd",
      "HGgDDDDDDDDDDDDgd",
      "HggDDDDDDDDDDDDgd",
      "HggDDcDDDDDDcDDgd",
      ".ggDDDDDDDDDDDgd.",
      ".gggDDDDDDDDDggd.",
      "..gggdddddddggd..",
      "...ggggdddgggd...",
      ".....ggggggd....."
    ], PAL);

    // 上部の小さな掛け具
    px(11, 2, PAL.H);
    px(12, 2, PAL.G);

    // 並ぶ7本の銀色の金属鍵（くっきり等間隔）
    const tines = [
      { x: 5, len: 5 },
      { x: 7, len: 6 },
      { x: 9, len: 7 },
      { x: 11, len: 8 },
      { x: 13, len: 7 },
      { x: 15, len: 6 },
      { x: 17, len: 5 }
    ];

    // 中央の二本がぴんと弾かれて小気味よく震える
    const p1 = f % 18;
    const p2 = (f + 9) % 18;
    const vibL = (p1 < 2) ? 1 : (p1 === 2 || p1 === 4) ? -1 : 0;
    const vibC = (p2 < 2) ? 1 : (p2 === 2 || p2 === 4) ? -1 : 0;

    tines.forEach((tn, idx) => {
      let dy = 0;
      let shine = false;
      if (idx === 2 && p1 < 5) { dy = vibL; shine = p1 < 3; }
      if (idx === 3 && p2 < 5) { dy = vibC; shine = p2 < 3; }
      for (let j = 0; j < tn.len; j++) {
        const yy = 7 + j + (j > 2 ? Math.max(0, dy) : 0);
        const col = shine ? (j >= tn.len - 2 ? "#ffffff" : "#cef5ff") : (j === tn.len - 1 ? PAL.W : j % 2 === 0 ? PAL.T : PAL.t);
        px(tn.x, yy, col);
      }
      px(tn.x, 8, "#e6f0fc");
    });

    // 弾かれた瞬間の小さな光の粒
    if (p1 === 0 || p1 === 1) {
      dot(9, 15, "#ffffff");
      dot(8, 14, "#9eeaff");
    }
    if (p2 === 0 || p2 === 1) {
      dot(11, 16, "#ffffff");
      dot(12, 15, "#9eeaff");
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
return african_mbira_gourd_8bit;
},
function(){
const traditional_soy_brewery_8bit = (() => {
  // 大きな木桶が覗く黒壁の醤油蔵　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#8292b2",
    R: "#505d78",
    r: "#333c52",
    W: "#f5f1e6",
    w: "#cbc4b5",
    B: "#423c50",
    b: "#2a2534",
    D: "#1b141e",
    T: "#cb7e34",
    t: "#94501c",
    h: "#5c3018",
    N: "#e03832",
    n: "#9e1b24",
    C: "#fff5e6"
  };

  function scene(f) {
    art(2, 3, [
      "..LWWWWWWWWWWWL..",
      "..RrRrRrRrRrRrR..",
      ".LrRrRrRrRrRrRrL.",
      ".RrRrRrRrRrRrRrR.",
      "LRrRrRrRrRrRrRrRL",
      "rrrrrrrrrrrrrrrrr",
      ".WWwWWWWWWWWWwWW.",
      ".WWbBDDDDDDDBbWW.",
      ".WWwwwwwwwwwwwWW.",
      ".WWBDDDDDDDDDBWW.",
      ".WWBDDDDDDDDDBWW.",
      ".BbBDDDDDDDDDBbB.",
      ".BbBDDDDDDDDDBbB.",
      ".BbBDttTTTttDBbB.",
      ".BbBDhhTTTthDBbB.",
      ".BbBDttTTTttDBbB.",
      ".BbBDhhTTTthDBbB.",
      ".wwwBhhhhhhhBwww."
    ], PAL);

    // 瓦屋根のわずかな照り
    const sh = f % 48;
    if (sh >= 6 && sh <= 10) px(5 + (sh - 6) * 2, 5, "#a8b8d6");

    // 入口の赤い三連暖簾（揃って風でふわりと揺れる）
    const sw = Math.sin((f / N) * Math.PI * 2);
    const dBot = sw > 0.45 ? 1 : sw < -0.45 ? -1 : 0;

    const panels = [6, 9, 12];
    panels.forEach((px0, idx) => {
      // 上段・中段は垂直にすっきり配置
      px(px0, 12, PAL.N);
      px(px0 + 1, 12, PAL.n);
      px(px0, 13, PAL.N);
      px(px0 + 1, 13, idx === 1 ? PAL.C : PAL.N);
      px(px0, 14, idx === 1 ? PAL.C : PAL.N);
      px(px0 + 1, 14, PAL.n);
      // 裾だけ優しく風を受ける
      px(px0 + dBot, 15, PAL.n);
      px(px0 + 1 + dBot, 15, PAL.N);
    });

    // 白漆喰の蔵窓の小さな灯り
    if (f % 24 >= 10 && f % 24 <= 12) dot(10, 10, "#f5d89a");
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
return traditional_soy_brewery_8bit;
},
function(){
const spring_petal_stone_step_8bit = (() => {
  // 花びらが積もる古い苔石段　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    L: "#d4dae6",
    S: "#9ea6b8",
    s: "#737b8f",
    D: "#4a5063",
    M: "#7ad156",
    m: "#4a9636",
    d: "#2f6922",
    P: "#ffb8d4",
    p: "#eb6e9c",
    W: "#fff0f6"
  };

  function scene(f) {
    // 緩やかにすり減った三段の古い苔石段
    art(3, 9, [
      "...LLLLLSSLLPPLLL.",
      "..mMSSLpSSLPPSSMm.",
      "..dmDDDDDDDDDDDdd.",
      "..mSLPSSLSLLSSPLm.",
      ".mMLLpLLLLPSPPmML.",
      ".mSSsSSSSSSssMmMs.",
      ".dmDDDDDDDDDDDdmd.",
      ".SLPPSSLSLMMLLSSL.",
      "mMPPLSSsSMMmLLpPL.",
      "dmSSsSSSSdmMSSSSm.",
      "dDDDDDDDDDDDDDDDd.",
      "DDDDDDDDDDDDDDDDd."
    ], PAL);

    // そよ風で石段の上空を舞い上がる桃色の花びら
    const petals = [
      { bx: 11, by: 6, amp: 2.0, phase: 0, h: 4, col: PAL.p },
      { bx: 15, by: 7, amp: 1.5, phase: 16, h: 4, col: PAL.P },
      { bx: 8, by: 10, amp: 1.8, phase: 30, h: 6, col: PAL.p }
    ];
    petals.forEach((pt, idx) => {
      const t = ((f + pt.phase) % N) / N;
      const py = pt.by - Math.round(t * pt.h);
      const pxx = pt.bx + Math.round(Math.sin(t * Math.PI * 2 + idx) * pt.amp);
      if (py >= 2 && py <= 19 && pxx >= 2 && pxx <= 20) {
        dot(pxx, py, pt.col);
        if (idx === 0) dot(pxx + 1, py, PAL.P);
      }
    });

    // 積もった花びらの小さなきらめき
    if (f % 24 < 3) dot(14, 10, PAL.W);
    if (f % 24 >= 12 && f % 24 < 15) dot(6, 17, PAL.W);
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
return spring_petal_stone_step_8bit;
},
function(){
const heat_conduction_wax_rod_8bit = (() => {
  // 熱が伝わる銅棒とろう玉実験　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    C: "#f4a152",
    c: "#c86c28",
    M: "#626a7d",
    m: "#3f4556",
    L: "#a8e6ff",
    l: "#5eb5e0",
    G: "#dcefff",
    F: "#fff280",
    O: "#ff8c28",
    R: "#e03c28",
    W: "#fffaf0",
    w: "#cfc8d8"
  };

  function scene(f) {
    // 鉄製スタンドと水平の銅棒、左下のアルコールランプ
    art(3, 8, [
      "CCCCCCCCCCCCCCCCm.",
      "ccccccccccccccccM.",
      "...............mM.",
      "...............mM.",
      "...............mM.",
      "...............mM.",
      "...............mM.",
      "..m............mM.",
      ".GGG...........mM.",
      ".LLL...........mM.",
      ".lLl.........mmMMm",
      ".lLl.........MMMMM"
    ], PAL);

    // 左端を温める揺らぐ炎
    const flick = f % 4;
    px(5, 13, PAL.O);
    px(5, 12, flick < 2 ? PAL.F : PAL.O);
    px(4, 12, flick === 1 ? PAL.R : PAL.O);
    px(6, 12, flick === 2 ? PAL.R : PAL.O);
    px(5, 11, flick % 2 === 0 ? PAL.F : PAL.R);
    px(5, 14, PAL.R);

    // 熱の赤い光が左から右へ銅棒を伝わる
    const heatX = Math.floor((f % 48) / 3);
    for (let x = 0; x <= Math.min(15, heatX); x++) {
      const dist = heatX - x;
      if (dist <= 2) {
        px(3 + x, 8, "#fff28a");
        px(3 + x, 9, "#ff7828");
      } else if (dist <= 6) {
        px(3 + x, 8, "#ff9e4a");
        px(3 + x, 9, "#e84a28");
      } else {
        px(3 + x, 9, "#d95b2a");
      }
    }

    // くっきり丸みのある四つの白いろう玉が順にぽとりと揺れる
    const waxXs = [8, 11, 14, 17];
    waxXs.forEach((wx, idx) => {
      const trigger = 4 + idx * 10;
      const dt = (f - trigger + N) % N;
      const drop = dt < 6 && dt >= 2 ? 1 : 0;
      const glow = dt < 4;
      // 銅棒直下からくっきり白い粒として描画
      px(wx, 10, glow ? "#ffe8cc" : PAL.W);
      dot(wx, 10 + drop, glow ? "#fff8de" : "#ffffff");
      dot(wx, 11 + drop, glow ? "#ffd4a8" : PAL.W);
      dot(wx - 1, 10 + drop, "#c4bccf");
    });

    // 小さな火の粉粒
    const sp = f % 12;
    if (sp < 4) dot(4 + (sp % 2), 6 - Math.floor(sp / 2), "#ffcf4a");
    if (sp >= 6 && sp < 10) dot(8 + (sp % 2), 6, "#ff9438");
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
return heat_conduction_wax_rod_8bit;
},
function(){
const street_chestnut_roaster_8bit = (() => {
  // 焼き栗鍋を混ぜる冬の屋台おじさん　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 3 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.1 - f * Math.PI / 12 + seed * 2) * 0.7), y - k, k % 2 === 0 ? "#8e9ab8" : "#bac5de");
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const PAL = {
    H: "#7b89a3",
    h: "#4e5970",
    S: "#ffd4b0",
    s: "#e6a47e",
    k: "#f28e88",
    E: "#2d1d2b",
    R: "#e03838",
    r: "#a31e28",
    J: "#4a6085",
    j: "#32425e",
    P: "#4a4452",
    p: "#2d2836",
    C: "#b86420",
    c: "#7a3812",
    G: "#f09e3e",
    W: "#b8743a",
    w: "#824c22",
    T: "#e8eef5"
  };

  function scene(f) {
    const bob = Math.floor(Math.sin((f / N) * Math.PI * 2) * 0.5 + 0.5);
    const stir = Math.round(Math.sin((f / 12) * Math.PI));

    // ハンチング帽と赤いマフラーの店主、右に丸い焼き栗鉄鍋
    art(3, 4 + (bob ? 0 : 1), [
      "..HHHHHh.........",
      ".HHHHHHHHh.......",
      ".hhhhhhhhh.......",
      "..SSsSsSS........",
      "..SEsSsES........",
      "..SkSSSkS........",
      "..RRRRRRRr.......",
      ".rRRRRRRRRr......",
      ".JJrRrrRrJJ......",
      ".JJJJrrJJJ..pPPp.",
      ".JJJsSJJJ..pCGCCp",
      ".JJJjjJ...pCCGCcp",
      ".jjjjj....pGcCCcp",
      "...........ppPPpp"
    ], PAL);

    // 屋台の木のカウンター台座
    art(3, 18, [
      "WWWWWWWWWWWWWWWWW",
      "wwwwwwwwwwwwwwwww",
      "wWWwWWWWwWWWWwWWw"
    ], PAL);

    // 手元から伸びるへらと焼き栗の動き
    dot(9, 14 + (bob ? 0 : 1), PAL.S);
    dot(10 + stir, 14, PAL.T);
    dot(11 + stir, 15, PAL.T);
    dot(12 + stir, 15, "#ffffff");
    if (stir > 0) {
      px(15, 14, PAL.G);
      px(17, 15, "#ffcf70");
    } else if (stir < 0) {
      px(14, 14, PAL.G);
      px(16, 16, "#ffcf70");
    } else {
      px(15, 15, PAL.G);
    }

    // 鍋から昇るくっきりした湯気と香ばしい光
    steam(15, 11, 6, f, 0);
    steam(18, 11, 5, f, 2);
    if (f % 16 === 0 || f % 16 === 1) dot(16, 10, "#ffdd57");
    if (f % 16 === 8 || f % 16 === 9) dot(14, 11, "#ffa73b");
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
return street_chestnut_roaster_8bit;
},
function(){
const tin_acrobat_wheel_toy_8bit = (() => {
  // 鉄輪の中で回るブリキの曲芸車　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const RED = "#df3432";
  const HI = "#ff7c5e";
  const DARK = "#991b24";
  const GOLD = "#f4c048";

  function scene(f) {
    const cx = 11.5, cy = 11.5;
    const rot = (f / N) * Math.PI * 2;

    // すっきり細めにして内側を広く取った赤い歯車リング
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx) + rot;
        const tooth = Math.cos(ang * 10) > 0.35 ? 1.1 : 0;
        if (r >= 6.8 && r <= 8.2 + tooth) {
          let col = RED;
          if (r < 7.4) col = GOLD;
          else if (dy < -1 && dx < 3) col = HI;
          else if (dy > 2 || dx > 3) col = DARK;
          px(x, y, col);
        }
      }
    }

    // 大きく見やすくした黄色いブリキ自動車（内側下部を走行）
    const drive = Math.sin((f / 12) * Math.PI) * 1.1;
    const cx0 = 8 + Math.round(drive);
    const cy0 = 12 + (Math.abs(drive) > 0.7 ? -1 : 0);

    // 屋根・水色の窓
    px(cx0 + 2, cy0, "#fff07c");
    px(cx0 + 3, cy0, "#fff07c");
    px(cx0 + 4, cy0, "#f5c22c");
    px(cx0 + 1, cy0 + 1, "#f5c22c");
    px(cx0 + 2, cy0 + 1, "#9ce6ff");
    px(cx0 + 3, cy0 + 1, "#ffffff");
    px(cx0 + 4, cy0 + 1, "#6ec8f0");
    px(cx0 + 5, cy0 + 1, "#f5c22c");

    // 黄色い車体と前照灯
    for (let i = 0; i <= 7; i++) {
      px(cx0 + i, cy0 + 2, i === 7 ? "#fff8b8" : i < 4 ? "#ffe045" : "#e6a41e");
      px(cx0 + i, cy0 + 3, i === 7 ? "#ff683b" : i < 2 ? "#ffd83b" : "#c88216");
    }
    // 小さなタイヤ（回転光沢）
    px(cx0 + 1, cy0 + 4, "#352c40");
    px(cx0 + 5, cy0 + 4, "#352c40");
    const sp = Math.floor(f / 3) % 2;
    dot(cx0 + 1, cy0 + 4, sp === 0 ? "#a095b5" : "#352c40");
    dot(cx0 + 5, cy0 + 4, sp === 1 ? "#a095b5" : "#352c40");

    // 走行の勢いスパーク
    if (f % 6 < 3) dot(cx0 - 1, cy0 + 3, "#ffffff");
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
return tin_acrobat_wheel_toy_8bit;
},
function(){
const woven_coaster_stack_8bit = (() => {
  // 色違いが重なる布編みコースター　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function disc(cx, cy, rx, ry, h, pal) {
    // すっきり丸みのある側面厚み（交互縫い目）
    for (let dy = 1; dy <= h; dy++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) <= 1.0) {
          const yBot = Math.round(cy + Math.sqrt(Math.max(0, 1 - nx * nx)) * ry) + dy;
          const stitch = ((x + dy) % 2 === 0);
          px(x, yBot, dy === h ? pal.dark : stitch ? pal.side : pal.mid);
        }
      }
    }
    // 渦巻き綿ロープの上面
    for (let y = cy - ry; y <= cy + ry; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const d = Math.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2);
        if (d <= 1.0) {
          const ring = Math.floor(d * 3.6);
          const weave = ((x + y) % 2 === 0);
          let col = pal.base;
          if (ring % 2 === 0) col = weave ? pal.hi : pal.base;
          else col = weave ? pal.base : pal.mid;
          if (d < 0.25) col = pal.hi;
          px(x, y, col);
        }
      }
    }
  }

  function scene(f) {
    // 下から 青・生成り・赤 の三枚
    const blue = { hi: "#82b4ff", base: "#3d74e0", mid: "#2850ad", side: "#24489e", dark: "#162d6b" };
    const cream = { hi: "#fffdf5", base: "#e8ddca", mid: "#c4b59b", side: "#b3a38a", dark: "#80725b" };
    const red = { hi: "#ff9e96", base: "#e0403a", mid: "#b0262a", side: "#a62226", dark: "#6e131a" };

    disc(12, 16, 7, 3, 2, blue);
    disc(10, 12, 7, 3, 2, cream);

    // 一番上の赤い一枚がふわりと少し浮いて軽やかに重なる
    const lift = Math.round((Math.sin((f / N) * Math.PI * 2) * 0.5 + 0.5) * 1.4);
    const ryTop = 7 - lift;
    disc(12, ryTop, 7, 3, 2, red);

    // 渦巻き縫いのきらめき
    const gl = f % 24;
    if (gl < 3) dot(11 + gl, ryTop - 1, "#fff2f0");
    if (gl >= 12 && gl < 14) dot(8, 11, "#ffffff");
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
return woven_coaster_stack_8bit;
},
function(){
const spinning_top_arena_8bit = (() => {
  // 木製対戦皿のコマ対決　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function drawTop(tx, ty, hi, mid, dark, f) {
    const sp = Math.floor(f / 2) % 2;
    // 軸先
    px(tx, ty + 2, "#e8edf5");
    // 広い円盤コマ胴体
    px(tx - 1, ty + 1, dark);
    px(tx, ty + 1, mid);
    px(tx + 1, ty + 1, dark);
    px(tx - 2, ty, dark);
    px(tx - 1, ty, mid);
    px(tx, ty, sp === 0 ? "#ffffff" : hi);
    px(tx + 1, ty, mid);
    px(tx + 2, ty, dark);
    // 上面のツヤ帯
    px(tx - 1, ty - 1, hi);
    px(tx, ty - 1, sp === 1 ? "#ffffff" : hi);
    px(tx + 1, ty - 1, mid);
    // 小さな芯棒
    px(tx, ty - 2, "#fff6d8");
  }

  function scene(f) {
    const cx = 11.5, cy = 14.5;
    // 浅い丸盆の木製対戦皿
    for (let dy = 2; dy >= 1; dy--) {
      for (let y = 10; y <= 19; y++) {
        for (let x = 2; x <= 21; x++) {
          const d = ((x - cx) / 9) ** 2 + ((y - cy) / 4.2) ** 2;
          if (d <= 1.0 && y >= cy - 0.5) px(x, y + dy, d > 0.72 ? "#73401c" : "#8f5226");
        }
      }
    }
    for (let y = 10; y <= 19; y++) {
      for (let x = 2; x <= 21; x++) {
        const d = ((x - cx) / 9) ** 2 + ((y - cy) / 4.2) ** 2;
        if (d <= 1.0) {
          let col = "#d99a54";
          if (d > 0.78) col = y < cy ? "#e6b273" : "#b87434";
          else if (d < 0.16) col = "#8f5424";
          else if (Math.abs(d - 0.45) < 0.08) col = "#bf7e3e";
          px(x, y, col);
        }
      }
    }

    // 皿の内側で激突し合う赤と青のコマ
    const phase = (f % 24) / 24;
    const close = Math.sin(phase * Math.PI * 2);
    const sep = 2.7 + (close * 0.5 + 0.5) * 2.0;
    const bx = Math.round(cx - sep);
    const by = 13 + Math.round(Math.sin(phase * Math.PI * 2) * 0.6);
    const rx = Math.round(cx + sep);
    const ry = 13 - Math.round(Math.sin(phase * Math.PI * 2) * 0.6);

    drawTop(bx, by, "#7cd8ff", "#2e7ce8", "#1846a8", f);
    drawTop(rx, ry, "#ff9e96", "#e63c38", "#9c1b24", f + 1);

    // 衝突時のくっきりした火花
    if (sep < 3.4) {
      const mx = Math.round(cx);
      const my = 12;
      dot(mx, my, "#ffffff");
      dot(mx - 1, my - 1, "#fff06b");
      dot(mx + 1, my - 1, "#ff9638");
      dot(mx, my - 2, "#ffe868");
      dot(mx, my + 1, "#ff9638");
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
return spinning_top_arena_8bit;
}
]);
