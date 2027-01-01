window.pixelBatch("9071-8bit",[
function(){
const toy_wooden_train_8bit = (() => {
  // 木のおもちゃ汽車　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241628";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 1 && x < S - 2 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    R: "#e6353f", r: "#a61c2a", h: "#ff8078",
    B: "#2d7ce8", b: "#18469e", s: "#73c2ff",
    Y: "#f7c22d", y: "#c78610", l: "#fff08a",
    W: "#fffaf0", D: "#493e5e"
  };

  const engineRows = [
    ".ll..ssss.",
    ".YY..BBBB.",
    "hYY..BWWB.",
    "RRRR.BWWB.",
    "RRRRRBRRB.",
    "RRRRRRRRR.",
    "YYYYYYYYY.",
    ".DD...DD.."
  ];
  const carRows = [
    ".....",
    ".....",
    ".....",
    ".YYY.",
    "sBBBs",
    "BBBBb",
    "BBBBb",
    "DD.DD"
  ];

  function wheel(cx, cy, rot) {
    px(cx - 1, cy - 1, "#2a1b2e"); px(cx, cy - 1, "#493e5e"); px(cx + 1, cy - 1, "#2a1b2e");
    px(cx - 1, cy, "#493e5e"); px(cx, cy, "#f7c22d"); px(cx + 1, cy, "#2a1b2e");
    px(cx - 1, cy + 1, "#2a1b2e"); px(cx, cy + 1, "#2a1b2e"); px(cx + 1, cy + 1, "#2a1b2e");
    const offsets = [[-1, 0], [0, -1], [1, 0], [0, 1]];
    const [ox, oy] = offsets[rot % 4];
    dot(cx + ox, cy + oy, "#fff29e");
  }

  function puff(cx, cy, big) {
    if (big) {
      px(cx, cy, "#ffffff"); px(cx + 1, cy, "#eef5ff");
      px(cx, cy + 1, "#d5e4f7"); px(cx + 1, cy + 1, "#bccde8");
    } else {
      px(cx, cy, "#ffffff"); px(cx + 1, cy, "#d5e4f7");
    }
  }

  function scene(f) {
    const chug1 = (f % 12 < 3) ? -1 : 0;
    const chug2 = ((f + 4) % 12 < 3) ? -1 : 0;
    const rot = Math.floor(f / 3) % 4;

    // 煙突から丸い煙が斜め右上へ浮かぶ
    for (let i = 0; i < 2; i++) {
      const p = ((f + i * 18) % 36) / 36;
      const sx = Math.round(5 + p * 8);
      const sy = Math.round(9 - p * 6);
      if (p < 0.85) puff(sx, sy, p > 0.25 && p < 0.72);
    }

    // 機関車＋磁石連結＋貨車（横幅20px内に収める）
    art(4, 11 + chug1, engineRows, pal);
    px(3, 15 + chug1, "#fff08a");
    px(3, 16 + chug1, "#c78610");
    px(13, 17, "#9ea9c2");
    art(14, 11 + chug2, carRows, pal);

    // 回転車輪
    wheel(5, 19, rot);
    wheel(9, 19, rot);
    wheel(12, 19, rot);
    wheel(15, 19, rot);
    wheel(18, 19, rot);
    for (let x = 4; x <= 19; x++) dot(x, 21, "#625b78");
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
return toy_wooden_train_8bit;
},
function(){
const toy_spinning_top_8bit = (() => {
  // カラフルコマ　12fps・24コマ
  const S = 24, N = 24;
  const K = "#241628";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const lean = Math.sin(t * 2) > 0.55 ? 1 : (Math.sin(t * 2) < -0.55 ? -1 : 0);
    const shift = (f * 0.85) % 3;

    // 影
    for (let x = 8; x <= 15; x++) dot(x, 21, "#5c5473");

    // 木の軸
    for (let y = 3; y <= 7; y++) {
      px(11 + lean, y, y === 3 ? "#f5c284" : "#c77d3c");
      px(12 + lean, y, "#8f4e22");
    }

    // 立体カーブを帯びた赤・黄・青の回転縞模様
    const widths = [3, 5, 7, 7, 6, 5, 4, 3, 2, 1];
    const baseColors = ["#eb3440", "#ffd12e", "#2b82f0"];
    const lightColors = ["#ff8880", "#fff39c", "#7bcaff"];
    const darkColors = ["#9e1c2b", "#c4840e", "#1646a0"];

    for (let j = 0; j < widths.length; j++) {
      const y = 8 + j;
      const hw = widths[j];
      const cx = 11.5 + (j < 6 ? lean * 0.75 : lean * 0.2);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - (cx - hw)) / Math.max(1, hw * 2);
        if (j >= 8) {
          px(x, y, u < 0.5 ? "#eef5ff" : "#899ab8");
          continue;
        }
        // 中央が手前に張り出す丸みカーブ帯
        const curve = Math.sin(u * Math.PI) * 1.1;
        const band = Math.floor((j + curve) / 2.2) % 3;
        const swayC = (Math.floor(u * 2.5 + shift) + band) % 3;
        const ci = j < 6 ? swayC : band;
        let col = baseColors[ci];
        if (u < 0.28) col = lightColors[ci];
        else if (u > 0.72) col = darkColors[ci];
        px(x, y, col);
      }
    }
    px(11, 18, "#e6f2ff");
    px(12, 18, "#7e8fab");
    px(11, 19, "#899ab8");

    // 回転ツヤ線
    if (f % 4 < 2) {
      dot(3, 10, "#9be8ff"); dot(20, 12, "#ffe57a");
    } else {
      dot(3, 12, "#ffe57a"); dot(20, 10, "#9be8ff");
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
return toy_spinning_top_8bit;
},
function(){
const toy_plush_rabbit_8bit = (() => {
  // うさぎのぬいぐるみ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2b1b30";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    W: "#fffaf7", C: "#ead4e2", S: "#cbb0c4",
    P: "#ffa8c2", p: "#eb789e",
    B: "#42a4f5", b: "#1d6bc7", h: "#9ee2ff",
    E: "#29182e"
  };

  const headBody = [
    "..WWWWWW..",
    ".WWWWWWWW.",
    "WWWWWWWWCS",
    "WWCWWWWCWS",
    "WWPWWWWPWS",
    ".WWWPWWCS.",
    "..WWCCWW..",
    "..WWCCWW..",
    ".WWWWWWCS.",
    "WWWWWWWCCS",
    "WWCWWWWCCS",
    "WCWSSSSWCW",
    ".WSC..CSW.",
    "..CC..CC.."
  ];

  function earLeft(x, y) {
    art(x, y, [
      ".WW.",
      "WPPW",
      "WPPW",
      "WpPW",
      "WpPW",
      "WppC",
      ".pC."
    ], pal);
  }

  function earRight(x, y) {
    art(x, y, [
      ".WW.",
      "WPPW",
      "WPPW",
      "WPpW",
      "WPpC",
      "WppC",
      ".Cp."
    ], pal);
  }

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const earL = Math.sin(t * 2) > 0.45 ? -1 : 0;
    const earR = Math.sin(t * 2 + 1.4) > 0.45 ? -1 : 0;
    const breathe = Math.sin(t) > 0.5 ? 1 : 0;
    const blink = (f === 26 || f === 27);

    // まるい白尻尾
    const ty = 15 + breathe;
    px(17, ty, "#fffaf7"); px(18, ty, "#fffaf7");
    px(17, ty + 1, "#fffaf7"); px(18, ty + 1, "#ead4e2");
    px(17, ty + 2, "#cbb0c4");

    art(6, 5 + breathe, headBody, pal);
    earLeft(3, 6 + earL + breathe);
    earRight(15, 6 + earR + breathe);

    // 目とほっぺ
    if (blink) {
      px(8, 8 + breathe, "#29182e");
      px(13, 8 + breathe, "#29182e");
    } else {
      px(8, 8 + breathe, "#29182e");
      px(13, 8 + breathe, "#29182e");
      dot(8, 7 + breathe, "#fffaf7");
      dot(13, 7 + breathe, "#fffaf7");
    }
    px(10, 10 + breathe, "#ff7aa8");
    px(11, 10 + breathe, "#eb598e");

    // 首元の小さな青い蝶リボン（結び目くっきり）
    dot(9, 11 + breathe, "#42a4f5"); dot(12, 11 + breathe, "#42a4f5");
    dot(10, 11 + breathe, "#9ee2ff"); dot(11, 11 + breathe, "#9ee2ff");
    dot(10, 12 + breathe, "#1d6bc7"); dot(11, 12 + breathe, "#1d6bc7");
    dot(9, 13 + breathe, "#42a4f5"); dot(12, 13 + breathe, "#1d6bc7");

    if (f >= 14 && f <= 18) dot(19, 4, "#ffd4e5");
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
return toy_plush_rabbit_8bit;
},
function(){
const toy_toy_robot_8bit = (() => {
  // ブリキのロボット　12fps・24コマ
  const S = 24, N = 24;
  const K = "#1f162b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const pal = {
    L: "#73c2ff", B: "#2974e0", D: "#164396",
    S: "#dbe7f5", s: "#8c9fb8",
    Y: "#ffe042", O: "#ff9b1f",
    R: "#eb3542", W: "#ffffff"
  };

  const headRows = [
    ".BBBBBBBB.",
    "LBYBBLBYBD",
    "LBBBBBBBBD",
    "DBsWsWsWBD",
    ".DDDDDDDD."
  ];

  const bodyRows = [
    "LBBBBBBBBD",
    "LBBWWWWBBD",
    "LBBWRWWBBD",
    "LBBWWWWBBD",
    "DBBBBBBBBD",
    ".DsBBBBsD."
  ];

  function scene(f) {
    const t = (f / N) * Math.PI * 2;
    const step = Math.sin(t) > 0 ? 1 : 0;
    const armL = Math.round(Math.sin(t) * 1.4);
    const armR = -armL;
    const glow = Math.sin(t * 2) > 0.2;
    const bob = (f % 6 === 0 || f % 6 === 1) ? -1 : 0;

    // 赤いアンテナ球（光る）
    px(11, 2 + bob, glow ? "#ffec80" : "#ff6e66");
    px(12, 2 + bob, glow ? "#fff9c2" : "#eb3542");
    px(11, 3 + bob, "#eb3542");
    px(12, 3 + bob, "#a61b2a");
    px(11, 4 + bob, "#dbe7f5");
    px(12, 4 + bob, "#8c9fb8");
    if (glow) dot(14, 2, "#fff099");

    // 頭部＋横の赤い耳ネジ
    art(7, 5 + bob, headRows, pal);
    px(6, 7 + bob, "#eb3542");
    px(17, 7 + bob, "#a61b2a");

    // 胴体（胸の丸メーター）
    art(7, 10 + bob, bodyRows, pal);
    // メーター針がカチカチ動く
    const needle = [[0, -1], [1, 0], [0, 1], [-1, 0]][Math.floor(f / 6) % 4];
    dot(11 + needle[0], 12 + bob + needle[1], "#eb3542");
    dot(11, 12 + bob, "#29182e");

    // 両腕（交互に振る）
    px(6, 11 + bob, "#8c9fb8");
    px(5, 11 + bob + armL, "#dbe7f5");
    px(5, 12 + bob + armL, "#8c9fb8");
    px(5, 13 + bob + armL, "#eb3542");
    px(4, 14 + bob + armL, "#dbe7f5");
    px(6, 14 + bob + armL, "#8c9fb8");

    px(17, 11 + bob, "#8c9fb8");
    px(18, 11 + bob + armR, "#dbe7f5");
    px(18, 12 + bob + armR, "#8c9fb8");
    px(18, 13 + bob + armR, "#eb3542");
    px(17, 14 + bob + armR, "#8c9fb8");
    px(19, 14 + bob + armR, "#dbe7f5");

    // 交互に歩く足
    const ly = 16 + (step ? 0 : 1);
    const ry = 16 + (step ? 1 : 0);
    // 左脚
    px(8, ly, "#8c9fb8"); px(9, ly, "#dbe7f5");
    px(8, ly + 1, "#2974e0"); px(9, ly + 1, "#2974e0");
    px(7, ly + 2, "#73c2ff"); px(8, ly + 2, "#2974e0"); px(9, ly + 2, "#164396");
    px(7, ly + 3, "#164396"); px(8, ly + 3, "#164396"); px(9, ly + 3, "#164396");
    // 右脚
    px(14, ry, "#8c9fb8"); px(15, ry, "#dbe7f5");
    px(14, ry + 1, "#2974e0"); px(15, ry + 1, "#2974e0");
    px(14, ry + 2, "#2974e0"); px(15, ry + 2, "#2974e0"); px(16, ry + 2, "#73c2ff");
    px(14, ry + 3, "#164396"); px(15, ry + 3, "#164396"); px(16, ry + 3, "#164396");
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
return toy_toy_robot_8bit;
},
function(){
const toy_kaleidoscope_tube_8bit = (() => {
  // 万華鏡の筒　12fps・36コマ
  const S = 24, N = 36;
  const K = "#21162a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  const gems = ["#ff4f9e", "#ffe042", "#47e6ff", "#75f06e", "#ff8d2e", "#b87cff", "#ffffff"];

  function scene(f) {
    const phase = (f / N) * 6;
    const roll = Math.floor(f / 6);

    // 斜めの青い紙筒（左下から右上へ）
    for (let u = 0; u <= 13; u++) {
      const cx = 5 + u * 0.85;
      const cy = 18 - u * 0.85;
      const hw = 2.6 + (u / 13) * 0.8;
      for (let v = -Math.ceil(hw); v <= Math.ceil(hw); v++) {
        if (Math.abs(v) > hw) continue;
        const x = cx + v * 0.7071;
        const y = cy + v * 0.7071;
        if (u <= 1) {
          // 左下の覗き口キャップ
          px(x, y, v < 0 ? "#4a536e" : "#24273b");
        } else if (u >= 12) {
          // 金のフチ枠
          px(x, y, v < 0 ? "#fff094" : "#d9981c");
        } else {
          // 青い星柄筒（回転で星の位置が滑らかに移動）
          let col = v < -1.1 ? "#6ec0ff" : (v > 1.2 ? "#19479c" : "#2d7ee8");
          const starU = (u + Math.floor(phase)) % 5;
          const starV = ((Math.round(v) + 2 + roll) % 4) - 1;
          if (starU === 2 && starV === 0) col = "#ffe45e";
          if (u === 5 && Math.round(v) === ((roll % 3) - 1)) col = "#fff5a8";
          if (u === 9 && Math.round(v) === (((roll + 1) % 3) - 1)) col = "#ffe45e";
          px(x, y, col);
        }
      }
    }

    // 右上の丸い覗き窓（金枠＋回転する幾何学の彩り）
    const mx = 16.5, my = 6.5;
    for (let y = 2; y <= 11; y++) {
      for (let x = 12; x <= 21; x++) {
        const dx = x - mx, dy = y - my;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= 4.3 && d > 3.1) {
          px(x, y, (dx + dy < 0) ? "#fff08c" : "#cf8e16");
        } else if (d <= 3.1) {
          const ang = Math.atan2(dy, dx) + (f / N) * Math.PI * 2;
          const seg = Math.floor(((ang + Math.PI * 4) / (Math.PI * 2)) * 6) % 6;
          const ring = d < 1.3 ? 1 : 0;
          const ci = (seg + roll + ring * 2) % gems.length;
          px(x, y, d < 0.85 ? "#ffffff" : gems[ci]);
        }
      }
    }

    // こぼれるカラフル光の粒
    const s1 = f % 12;
    if (s1 < 4) dot(21, 3, "#ff6ec4");
    else if (s1 < 8) dot(20, 2, "#ffe65e");
    else dot(21, 6, "#5ceeff");
    if ((f + 5) % 10 < 3) dot(13, 2, "#7aff8c");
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
return toy_kaleidoscope_tube_8bit;
},
function(){
const play_dice_pair_8bit = (() => {
  // 二つのサイコロ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#21162a";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  // 7x7 前面にくっきり分離した目（赤い1＋黒い2〜6）
  const frontPips = {
    1: [[3, 3, "#e02836"]],
    2: [[1, 1, K], [5, 5, K]],
    3: [[1, 1, K], [3, 3, K], [5, 5, K]],
    4: [[1, 1, K], [5, 1, K], [1, 5, K], [5, 5, K]],
    5: [[1, 1, K], [5, 1, K], [3, 3, K], [1, 5, K], [5, 5, K]],
    6: [[1, 1, K], [5, 1, K], [1, 3, K], [5, 3, K], [1, 5, K], [5, 5, K]]
  };

  function die(x, y, faceVal, sidePip) {
    // 上面ベベル (7x1)
    for (let i = 1; i <= 7; i++) px(x + i, y - 1, "#dce4f2");
    // 右面ベベル (1x7)
    for (let j = 0; j < 7; j++) px(x + 7, y + j, j === 0 ? "#cbd4e6" : "#a0acc7");
    if (sidePip === 2) {
      px(x + 7, y + 1, K);
      px(x + 7, y + 5, K);
    } else if (sidePip === 1) {
      px(x + 7, y + 3, K);
    }
    // 前面 (7x7 明るい象牙白)
    for (let j = 0; j < 7; j++) {
      for (let i = 0; i < 7; i++) {
        let col = "#fffef7";
        if (j === 6) col = "#d0d8e8";
        else if (i === 6) col = "#e6ebf5";
        px(x + i, y + j, col);
      }
    }
    // 出目をくっきり描画
    for (const [pi, pj, pc] of frontPips[faceVal]) {
      px(x + pi, y + pj, pc);
    }
    // 赤い1の目（十字に見えないよう丸みのある3x3の赤い点に）
    if (faceVal === 1) {
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          dot(x + 3 + di, y + 3 + dj, "#e02836");
        }
      }
      dot(x + 2, y + 2, "#ff8f96");
      dot(x + 4, y + 4, "#a81926");
    }
  }

  function scene(f) {
    const phase = Math.floor(f / 12) % 4;
    const sub = f % 12;
    let hop1 = 0, hop2 = 0;
    if (sub < 5) hop1 = -Math.round(Math.sin((sub / 5) * Math.PI) * 3);
    if (sub >= 4 && sub < 9) hop2 = -Math.round(Math.sin(((sub - 4) / 5) * Math.PI) * 3);

    const pairs = [
      [1, 5, 2, 1],
      [6, 2, 1, 2],
      [3, 1, 2, 2],
      [4, 6, 1, 1]
    ];
    const [a, b, sa, sb] = pairs[phase];
    const showA = (sub === 2 || sub === 3) ? ((a % 6) + 1) : a;
    const showB = (sub === 6 || sub === 7) ? ((b % 6) + 1) : b;

    // 影
    for (let x = 3; x <= 10; x++) dot(x, 18, "#605975");
    for (let x = 13; x <= 20; x++) dot(x, 20, "#605975");

    // 左・右の立方体サイコロ
    die(3, 8 + hop1, showA, sa);
    die(13, 11 + hop2, showB, sb);

    if ((showA === 1 && sub === 0) || (showB === 1 && sub === 9)) {
      dot(12, 5, "#ffe47a");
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
return play_dice_pair_8bit;
},
function(){
const play_dice_cup_8bit = (() => {
  // サイコロカップ　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241628";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 3 && y >= 3 && x < S - 3 && y < S - 3) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function drawCup(ox, oy) {
    // 滑らかな革製カップ（左上に底、右下へ口）
    const rows = [
      "..BBBB...",
      ".BLLLLB..",
      "LLLLLBB..",
      "LLBBBBD..",
      "LBBBBDD..",
      ".BBBDDG..",
      "..BDDGGG.",
      "...DGFGG.",
      "....GFFG.",
      ".....GG.."
    ];
    const pal = {
      L: "#e08d43", B: "#b56028", D: "#753519",
      G: "#f2c15a", F: "#3d1c1e"
    };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(4 + ox + i, 5 + oy + j, pal[row[i]]);
      }
    });
  }

  function miniDie(x, y, mode) {
    const rx = Math.round(x), ry = Math.round(y);
    for (let j = -1; j <= 4; j++) {
      for (let i = -1; i <= 4; i++) {
        if ((i === -1 || i === 4 || j === -1 || j === 4) &&
            !((i === -1 || i === 4) && (j === -1 || j === 4))) {
          dot(rx + i, ry + j, K);
        }
      }
    }
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 4; i++) {
        dot(rx + i, ry + j, j === 3 ? "#bcc7de" : (i === 3 ? "#d9e1f0" : "#fffef7"));
      }
    }
    if (mode === 1) {
      dot(rx + 1, ry + 1, "#e32e3b");
    } else if (mode === 2) {
      dot(rx, ry, K); dot(rx + 2, ry + 2, K);
    } else {
      dot(rx, ry, K); dot(rx + 2, ry, K);
      dot(rx, ry + 2, K); dot(rx + 2, ry + 2, K);
    }
  }

  function scene(f) {
    let cx = 0, cy = 0;
    if (f < 10) {
      cx = (f % 2 === 0) ? -1 : 0;
      cy = (f % 4 < 2) ? -1 : 0;
    }
    drawCup(cx, cy);

    // 床影
    for (let x = 10; x <= 19; x++) dot(x, 20, "#625a75");

    // 飛び出して跳ねるサイコロ2個（占有幅20px内に収める）
    const p = ((f - 6 + N) % N) / N;
    if (p < 0.78) {
      const u = p / 0.78;
      const x1 = 10 + u * 2.5;
      const y1 = 11 + Math.abs(Math.sin(u * Math.PI * 2)) * (-2.6 * (1 - u)) + u * 4.0;
      const x2 = 12 + u * 4.2;
      const y2 = 12 + Math.abs(Math.sin(u * Math.PI * 2.5)) * (-3.2 * (1 - u)) + u * 3.0;
      const m1 = u < 0.45 ? ((Math.floor(f / 2) % 3) + 1) : 1;
      const m2 = u < 0.55 ? (((Math.floor(f / 2) + 1) % 3) + 1) : 3;
      miniDie(x1, y1, m1);
      miniDie(x2, y2, m2);
    } else {
      miniDie(12, 15, 1);
      miniDie(16, 15, 2);
    }
    if (f === 12 || f === 13) dot(14, 8, "#ffe57a");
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
return play_dice_cup_8bit;
},
function(){
const play_chess_board_mini_8bit = (() => {
  // ミニチェス盤　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241628";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function drawBoard() {
    // 視認性のよい4x4市松模様の盤面
    for (let y = 11; y <= 18; y++) {
      const half = (y <= 14) ? (3 + (y - 11) * 2) : (9 - (y - 14) * 2);
      const x0 = 12 - half, x1 = 11 + half;
      for (let x = x0; x <= x1; x++) {
        const u = Math.floor(((x - 11.5) * 0.5 + (y - 14.5) + 12) / 2.2);
        const v = Math.floor((-(x - 11.5) * 0.5 + (y - 14.5) + 12) / 2.2);
        px(x, y, (u + v) % 2 === 0 ? "#f7e8c8" : "#9c5c33");
      }
    }
    // 盤の木枠側面
    for (let x = 3; x <= 11; x++) {
      const y = 15 + Math.round((x - 3) * 0.45);
      px(x, y, "#6e3b1e");
      px(x, y + 1, "#4a2412");
    }
    for (let x = 12; x <= 20; x++) {
      const y = 19 - Math.round((x - 12) * 0.45);
      px(x, y, "#4a2412");
      px(x, y + 1, "#33170d");
    }
  }

  function drawPiece(cx, by, isWhite, isKing, glow) {
    const rx = Math.round(cx), ry = Math.round(by);
    const body = isWhite ? "#ffffff" : "#515678";
    const shade = isWhite ? "#b5c2db" : "#30324a";
    const hi = isWhite ? "#fffef2" : "#9aa4cc";
    const shape = isKing ? [
      [0, -7, hi],
      [-1, -6, hi], [0, -6, body], [1, -6, shade],
      [0, -5, body],
      [-1, -4, body], [0, -4, body], [1, -4, shade],
      [0, -3, body],
      [0, -2, body], [1, -2, shade],
      [-1, -1, body], [0, -1, body], [1, -1, shade],
      [-1, 0, body], [0, 0, body], [1, 0, shade]
    ] : [
      [0, -4, hi],
      [-1, -3, hi], [0, -3, body], [1, -3, shade],
      [0, -2, body],
      [-1, -1, body], [0, -1, body], [1, -1, shade],
      [-1, 0, body], [0, 0, body], [1, 0, shade]
    ];

    for (const [ox, oy] of shape) {
      for (const [nx, ny] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        dot(rx + ox + nx, ry + oy + ny, K);
      }
    }
    for (const [ox, oy, c] of shape) {
      dot(rx + ox, ry + oy, glow ? "#fff294" : c);
    }
  }

  function scene(f) {
    drawBoard();
    let slide = 0, glow = false;
    if (f >= 4 && f < 14) {
      slide = (f - 4) / 10;
    } else if (f >= 14 && f < 24) {
      slide = 1;
      glow = (f >= 15 && f <= 20 && f % 2 === 1);
    } else if (f >= 24 && f < 32) {
      slide = 1 - (f - 24) / 8;
    }
    const pxPos = 9 + slide * 3;
    const pyPos = 16 - slide * 1;

    // 4体の駒を重ならないよう離して配置
    drawPiece(14, 11, false, true, false);
    drawPiece(6, 13, true, true, false);
    drawPiece(18, 15, false, false, false);
    drawPiece(pxPos, pyPos, true, false, glow);

    if (f >= 15 && f <= 21) {
      dot(Math.round(pxPos) - 2, Math.round(pyPos) - 5, "#ffe57a");
      dot(Math.round(pxPos) + 2, Math.round(pyPos) - 3, "#fff9cc");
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
return play_chess_board_mini_8bit;
},
function(){
const play_go_stones_8bit = (() => {
  // 碁石と碁笥　12fps・48コマ
  const S = 24, N = 48;
  const K = "#211626";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function drawBowl(cx, cy, f) {
    // 艶やかな木製の丸い碁笥
    const rx = 4.5, ry = 3.8;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1.0) continue;
        const l = -nx * 0.6 - ny * 0.5;
        let col = "#c27436";
        if (l > 0.62) col = "#f5b870";
        else if (l > 0.25) col = "#d98b43";
        else if (l < -0.45) col = "#6e3318";
        else if (l < -0.1) col = "#9c5124";
        px(x, y, col);
      }
    }
    // 口元の暗さと中の黒石
    for (let x = cx - 2; x <= cx + 2; x++) {
      px(x, cy - 3, "#3b3552");
      px(x, cy - 2, x < cx ? "#666b91" : "#2d2a40");
    }
    // すこし浮かせた蓋（明確に分離）
    const lidBob = (f >= 18 && f <= 26) ? -1 : 0;
    for (let x = cx - 1; x <= cx + 4; x++) {
      px(x, cy - 6 + lidBob, "#e8a55d");
      px(x, cy - 5 + lidBob, "#a65928");
    }
    px(cx + 1, cy - 7 + lidBob, "#f5c484");
    px(cx + 2, cy - 7 + lidBob, "#d98b43");
  }

  function stone(cx, cy, isBlack, shine) {
    const rx = Math.round(cx), ry = Math.round(cy);
    const body = isBlack ? "#484c6e" : "#f0f5ff";
    const hi = isBlack ? "#8893bd" : "#ffffff";
    const sh = isBlack ? "#292a40" : "#b3bfd6";

    // 分離用1pxアウトライン
    for (const [ox, oy] of [[0, -2], [1, -2], [-1, -1], [2, -1], [-2, 0], [3, 0], [-1, 1], [2, 1], [0, 2], [1, 2]]) {
      dot(rx + ox, ry + oy, K);
    }
    // くっきり丸い4x3碁石
    dot(rx, ry - 1, hi); dot(rx + 1, ry - 1, body);
    dot(rx - 1, ry, hi); dot(rx, ry, body); dot(rx + 1, ry, body); dot(rx + 2, ry, sh);
    dot(rx, ry + 1, sh); dot(rx + 1, ry + 1, sh);
    if (shine) {
      dot(rx, ry - 1, "#ffffff");
      dot(rx - 1, ry, isBlack ? "#cfe6ff" : "#ffffff");
    }
  }

  function scene(f) {
    for (let x = 4; x <= 19; x++) dot(x, 20, "#625b78");

    drawBowl(7, 13, f);

    const pulse = Math.floor(f / 6) % 8;
    // 黒碁石3つ（間隔を空けて重ならず配置）
    stone(14, 9, true, pulse === 1);
    stone(19, 10, true, pulse === 2);
    stone(16, 13, true, pulse === 3);
    // 白碁石3つ（手前）
    stone(11, 17, false, pulse === 4);
    stone(15, 18, false, pulse === 5);
    stone(19, 16, false, pulse === 6);

    if (pulse === 0) dot(5, 11, "#fff6cc");
    if (pulse === 7) dot(16, 12, "#d6f2ff");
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
return play_go_stones_8bit;
},
function(){
const play_mahjong_tile_8bit = (() => {
  // 麻雀牌の並び　12fps・36コマ
  const S = 24, N = 36;
  const K = "#1f1829";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  function tile(x, y, pattern, sheen) {
    // 背面エメラルドグリーンの厚み（上・右）
    for (let i = 0; i < 5; i++) {
      px(x + i, y - 1, i === 0 ? "#66e09a" : "#2cb86e");
    }
    px(x + 5, y - 1, "#1e9458");
    for (let j = 0; j < 9; j++) {
      px(x + 5, y + j, j < 2 ? "#2cb86e" : "#187a4a");
    }
    // 象牙色の前面 (5x9)
    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 5; i++) {
        let c = "#fffbf0";
        if (i === 4 || j === 8) c = "#dbd2be";
        else if (i === 0 && j === 0) c = "#ffffff";
        if (sheen >= 0 && Math.abs((i + j) - sheen) === 0) c = "#fff29e";
        px(x + i, y + j, c);
      }
    }
    // 丸模様（筒子風・文字なし）
    if (pattern === 0) {
      // 二筒：緑丸（上）と赤丸（下）
      dot(x + 1, y + 1, "#3cd67a"); dot(x + 2, y + 1, "#188f4a");
      dot(x + 1, y + 2, "#188f4a"); dot(x + 2, y + 2, "#0f5e30");
      dot(x + 1, y + 5, "#ff7878"); dot(x + 2, y + 5, "#e02c3b");
      dot(x + 1, y + 6, "#e02c3b"); dot(x + 2, y + 6, "#9e1925");
    } else if (pattern === 1) {
      // 三筒風：青丸・赤大丸・緑丸（縦/斜めで丸く）
      dot(x + 2, y + 1, "#1e70d6");
      dot(x + 2, y + 3, "#ff7878");
      dot(x + 1, y + 4, "#e32e3b"); dot(x + 2, y + 4, "#ffccd0"); dot(x + 3, y + 4, "#a61c28");
      dot(x + 2, y + 5, "#a61c28");
      dot(x + 2, y + 7, "#188f4a");
    } else {
      // 四筒風：4隅にくっきり丸ドット
      dot(x + 1, y + 2, "#188f4a"); dot(x + 3, y + 2, "#1e70d6");
      dot(x + 1, y + 6, "#1e70d6"); dot(x + 3, y + 6, "#188f4a");
    }
  }

  function scene(f) {
    let shift = 0, sheen = -1;
    if (f >= 4 && f < 12) shift = Math.round(((f - 4) / 8) * 2);
    else if (f >= 12 && f < 24) {
      shift = 2;
      if (f >= 13 && f <= 21) sheen = f - 13;
    } else if (f >= 24 && f < 32) shift = Math.round((1 - (f - 24) / 8) * 2);

    for (let x = 3; x <= 20; x++) dot(x, 20, "#625c78");

    // 左牌・右牌
    tile(3, 8, 0, -1);
    tile(15, 8, 2, -1);
    // 中央牌（すっとスライドして光る）
    const mx = 9, my = 8 - shift;
    for (let j = -2; j <= 9; j++) {
      dot(mx - 1, my + j, K);
      dot(mx + 6, my + j, K);
    }
    for (let i = 0; i <= 5; i++) {
      dot(mx + i, my - 2, K);
      dot(mx + i, my + 9, K);
    }
    tile(mx, my, 1, sheen);

    if (f >= 15 && f <= 20) dot(12, 3, "#ffe87a");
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
return play_mahjong_tile_8bit;
}
]);
