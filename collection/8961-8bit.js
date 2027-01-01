window.pixelBatch("8961-8bit",[
function(){
const terr_coral_reef_lagoon_8bit = (() => {
  // サンゴ礁の浅瀬　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    // 砂岩の断面土台
    oval(11.5, 14.2, 8.8, 5.2, "#6b3e30");
    oval(11.5, 13.4, 8.8, 4.9, "#9c6244");
    for (let x = 5; x <= 18; x++) px(x, 17 + (x > 8 && x < 15 ? 1 : 0), "#462926");
    // 前面の透き通る水断面
    for (let x = 5; x <= 18; x++) {
      const dip = x > 8 && x < 15 ? 1 : 0;
      px(x, 14 + dip, "#18a8a8");
      px(x, 15 + dip, "#107a84");
      px(x, 16 + dip, "#0a4c5e");
    }
    // 白い砂浜の縁
    oval(11.5, 10.6, 8.8, 4.8, "#e4cb98");
    oval(11.5, 10.2, 8.3, 4.3, "#f6e6c2");
    // エメラルドの浅瀬水面
    oval(11.5, 10.4, 6.9, 3.6, "#3cd2c8");
    oval(11.5, 10.3, 5.8, 2.9, "#18a8a8");
    // 透けて見える白い砂底パッチ
    oval(9.5, 11.1, 2.1, 1.1, "#60dccd");
    oval(13.5, 10.4, 2.2, 1.1, "#54d6c8");
    px(9, 11, "#88f0e4");
    // 泳ぐ小さな魚影（2匹が逆位相で周回）
    const f1x = Math.round(11.5 + 3.6 * Math.cos(a + 0.4));
    const f1y = Math.round(10.5 + 1.5 * Math.sin(a + 0.4));
    const f1d = -Math.sin(a + 0.4) >= 0 ? 1 : -1;
    px(f1x, f1y, "#083e50");
    px(f1x - f1d, f1y, "#186472");
    const f2x = Math.round(11.5 + 3.0 * Math.cos(a + 3.5));
    const f2y = Math.round(10.8 + 1.2 * Math.sin(a + 3.5));
    px(f2x, f2y, "#ff9238");
    px(f2x + 1, f2y, "#104c5c");
    // 波打つ水面のきらめき
    const wShift = Math.round(Math.sin(a * 2) * 1.1);
    px(8 + wShift, 9, "#e8fffc");
    px(9 + wShift, 9, "#a0f4ec");
    px(14 - wShift, 11, "#e8fffc");
    px(11 + Math.round(Math.cos(a * 2)), 12, "#b8f8f0");
    // 岸辺の揺れる海草
    const sway = Math.round(Math.sin(a) * 0.7);
    px(5, 11, "#1c6c34"); px(5, 10, "#3cb854"); px(5 + sway, 9, "#80e870");
    px(18, 11, "#1c6c34"); px(18, 10, "#3cb854"); px(18 - sway, 9, "#80e870");
    // 色とりどりのサンゴ群
    art(6, 5, [
      "p.p",
      "PP.",
      ".p."
    ], { p: "#ff9cb4", P: "#f45880" });
    art(15, 5, [
      "o.o",
      ".OO",
      ".o."
    ], { o: "#ffca5c", O: "#f48828" });
    art(10, 5, [
      ".YY.",
      "yGGy"
    ], { Y: "#ffea82", y: "#f0b830", G: "#c0801c" });
    // 手前の紫・ピンク・橙・金テーブルサンゴ
    art(6, 12, [
      ".v.",
      "vVV"
    ], { v: "#dcacf8", V: "#a86cd8" });
    art(14, 12, [
      ".p.",
      "pPO",
      ".O."
    ], { p: "#ff9cb4", P: "#f45880", O: "#f48828" });
    rect(10, 13, 3, 1, "#ffea82");
    px(11, 14, "#c0801c");
    // 砂浜のヒトデと貝
    px(4, 11, "#ff6c50");
    px(19, 12, "#fff8e8");
    // 水面のキラッとする星光
    const sp = f % 24;
    if (sp < 4) {
      const sx = f < 24 ? 12 : 8;
      const sy = f < 24 ? 8 : 11;
      px(sx, sy, "#ffffff");
      if (sp === 1 || sp === 2) {
        px(sx - 1, sy, "#c0fff8"); px(sx + 1, sy, "#c0fff8");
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
return terr_coral_reef_lagoon_8bit;
},
function(){
const terr_waterfall_cliff_8bit = (() => {
  // 滝の崖　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#1a1826";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    // 下部の岩盤土台
    oval(11.5, 16.5, 8.6, 4.0, "#3b3f56");
    rect(4, 15, 16, 3, "#585f7c");
    rect(5, 18, 14, 2, "#242636");
    // 背後へそびえる岩崖（角を落として自然な岩肌に）
    rect(4, 7, 16, 9, "#585f7c");
    rect(5, 6, 14, 1, "#585f7c");
    rect(4, 7, 4, 9, "#7a84a4");
    rect(16, 7, 4, 9, "#3b3f56");
    px(6, 10, "#242636"); px(6, 11, "#242636"); px(6, 12, "#242636");
    px(17, 9, "#242636"); px(17, 10, "#242636"); px(17, 11, "#242636");
    px(7, 9, "#a4b0cc"); px(16, 12, "#242636");
    // 滝壺の水面
    oval(11.5, 16.3, 7.2, 2.7, "#2478d4");
    oval(11.5, 16.0, 5.8, 2.0, "#48aaf2");
    // 崖の上の苔むした草地（自然な丸み）
    rect(5, 5, 14, 2, "#3fa040");
    rect(6, 4, 12, 1, "#76cc50");
    rect(4, 6, 16, 1, "#246e34");
    // 垂れ下がる苔房
    px(5, 7, "#3fa040"); px(5, 8, "#76cc50");
    px(7, 7, "#246e34"); px(7, 8, "#3fa040"); px(7, 9, "#76cc50");
    px(16, 7, "#246e34"); px(16, 8, "#3fa040");
    px(18, 7, "#3fa040"); px(18, 8, "#76cc50");
    // 上流の青い小川
    rect(9, 4, 6, 3, "#2478d4");
    rect(10, 4, 4, 3, "#48aaf2");
    for (let y = 4; y <= 6; y++) {
      if ((y - Math.floor(f / 2) + 48) % 3 === 0) px(11 + (y % 2), y, "#e8fbff");
    }
    // 勢いよく流れ落ちる滝本体
    rect(9, 7, 6, 9, "#2478d4");
    for (let x = 9; x <= 14; x++) {
      const sp = x % 2 === 0 ? 1 : 2;
      for (let y = 7; y <= 15; y++) {
        const ph = (y - Math.floor(f * sp * 0.5) + x * 2 + 96) % 5;
        let col = "#48aaf2";
        if (y === 7) col = ph < 3 ? "#ffffff" : "#90dcff";
        else if (x === 9 || x === 14) col = ph < 2 ? "#e8fbff" : "#164e9c";
        else if (ph === 0) col = "#ffffff";
        else if (ph === 1) col = "#90dcff";
        else if (ph === 4) col = "#2478d4";
        px(x, y, col);
      }
    }
    // 滝壺で弾ける泡と広がる波紋
    const b = Math.sin(a * 4) > 0 ? 1 : 0;
    rect(8 - b, 15, 8 + b * 2, 1, "#a8eaff");
    px(9, 15, "#ffffff"); px(11 + b, 15, "#ffffff"); px(14 - b, 15, "#ffffff");
    px(10, 16, b ? "#ffffff" : "#90dcff"); px(13, 16, b ? "#90dcff" : "#ffffff");
    const rp = Math.floor(f / 6) % 4;
    px(7 - rp % 2, 17, "#d8f8ff");
    px(16 + rp % 2, 17, "#d8f8ff");
    if (rp > 1) { px(10, 18, "#90dcff"); px(13, 18, "#90dcff"); }
    // 舞い上がる飛沫しぶき
    const sp1 = Math.floor((f % 12) / 4);
    px(7 - sp1 % 2, 14 - (sp1 === 1 ? 1 : 0), "#ffffff");
    const sp2 = Math.floor(((f + 6) % 12) / 4);
    px(16 + sp2 % 2, 14 - (sp2 === 1 ? 1 : 0), "#e8fbff");
    // 左右の苔石
    art(4, 15, [
      "GG",
      "RR",
      "rr"
    ], { G: "#76cc50", R: "#7a84a4", r: "#3b3f56" });
    art(18, 15, [
      "GG",
      "RR",
      "rr"
    ], { G: "#76cc50", R: "#585f7c", r: "#242636" });
    // 上部の小さな針葉樹（シルエットを凸凹に）
    art(5, 3, [
      ".L.",
      "LGG",
      ".t."
    ], { L: "#b2ec68", G: "#246e34", t: "#5c341e" });
    art(16, 3, [
      ".L.",
      "GGL",
      ".t."
    ], { L: "#76cc50", G: "#144224", t: "#5c341e" });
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
return terr_waterfall_cliff_8bit;
},
function(){
const terr_stepping_stones_8bit = (() => {
  // 小川の飛び石　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function stone(cx, cy, f, ph) {
    // 流れの白い波紋（石から少し外側に配置して輪郭を守る）
    const p = (f + ph) % 24;
    if (p < 12) {
      const col = p < 6 ? "#e6fbff" : "#98e4ff";
      px(cx - 2, cy + 1, col);
      px(cx + 2, cy, col);
    }
    // 飛び石のくっきり暗色影縁
    rect(cx - 1, cy + 1, 3, 1, "#2d3044");
    // 丸い平石上面
    rect(cx - 1, cy, 3, 1, "#b6bcd2");
    px(cx - 1, cy - 1, "#f2f6ff");
    px(cx, cy - 1, "#d8e2f4");
    px(cx + 1, cy - 1, "#b6bcd2");
    px(cx + 1, cy, "#7c829c");
  }

  function scene(f) {
    const a = f * TAU / N;
    // 土の断面ベース
    oval(11.5, 13.8, 8.7, 5.4, "#5f3924");
    oval(11.5, 13.0, 8.7, 5.0, "#8a5a38");
    // 前面の小川断面
    rect(6, 15, 4, 3, "#2d8cd0");
    rect(6, 17, 4, 1, "#1a5c9c");
    // 緑の草地トップ
    oval(11.5, 10.6, 8.7, 4.9, "#2e8436");
    oval(11.5, 10.2, 8.3, 4.5, "#50b440");
    // 飛び石へ続く土の小道
    rect(4, 8, 3, 2, "#c89c6a"); px(5, 8, "#e4c28e");
    rect(16, 12, 3, 2, "#c89c6a"); px(17, 13, "#e4c28e");
    // 右上から左下へ斜めに流れる小川
    for (let j = 0; j < 10; j++) {
      const y = 6 + j;
      const sx = Math.round(13 - j * 0.65);
      for (let w = 0; w < 5; w++) {
        const x = sx + w;
        const flow = (j * 2 + w - Math.floor(f / 3) + 48) % 6;
        const edge = w === 0 || w === 4;
        px(x, y, edge ? "#1a5c9c" : flow === 0 ? "#98e4ff" : flow === 1 ? "#56bcf0" : "#247cc8");
      }
    }
    // 岸に揺れる蒲の穂
    const sway = Math.sin(a) > 0.45 ? 1 : 0;
    line(4, 8, 4 + sway, 5, "#2e8436"); px(4 + sway, 5, "#6b3820");
    line(19, 9, 19 + sway, 6, "#2e8436"); px(19 + sway, 6, "#6b3820");
    // 小さな草花
    px(5, 12, "#ffe45c"); px(4, 12, "#ffffff");
    px(17, 8, "#ff90b0"); px(18, 8, "#fff8d8");
    // 3つの丸い平たい飛び石（斜めに等間隔配置）
    stone(8, 9, f, 0);
    stone(11, 11, f, 8);
    stone(14, 13, f, 16);
    // 川面のきらめき
    const sp = f % 24;
    if (sp < 5) px(f < 24 ? 14 : 8, f < 24 ? 7 : 13, "#ffffff");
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
return terr_stepping_stones_8bit;
},
function(){
const terr_ice_floe_8bit = (() => {
  // 浮かぶ流氷　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#0d1630";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
    for (const [x, y, c] of post) if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    const bob = Math.round(Math.sin(a) * 1.0);
    const bob2 = Math.round(Math.sin(a + 2.3) * 0.7);
    // 濃い青の冷たい海の断面ブロック（平たく角丸な台）
    rect(4, 11, 16, 8, "#0e285a");
    rect(3, 12, 18, 6, "#12346e");
    rect(4, 11, 16, 3, "#1b4a8f");
    rect(5, 19, 14, 1, "#081634");
    // 海面の波筋（ゆっくり横へ漂う）
    const d1 = Math.floor(f / 6) % 4;
    rect(4 + d1, 15, 2, 1, "#3c92d4");
    rect(13 - d1, 17, 3, 1, "#2466ae");
    px(17 - d1 % 2, 14, "#60b0ec");
    px(6 + d1 % 2, 18, "#0a1e44");
    // 大きな白い角張った流氷塊（海からくっきり浮かび上がる）
    art(4, 5 + bob, [
      "...WWWWWWW.....",
      ".WWWWWWWWWw....",
      "WWWWWWWWWWWww..",
      "wWWWWWWWWwCCw..",
      "BWWwCCCCccSSs..",
      "BBBBSSSssddddd.",
      "KNNNNNNNNNNNNK."
    ], {
      W: "#ffffff",
      w: "#e6f6ff",
      C: "#c4e4f8",
      c: "#9ad6f8",
      B: "#72c2f0",
      S: "#3e92d4",
      s: "#266eb2",
      d: "#143e78",
      K: "#1b4a8f",
      N: "#0a2048"
    });
    // 左下の小さな氷片
    art(4, 14 - bob2, [
      ".WW.",
      "WWC.",
      "BSd."
    ], { W: "#ffffff", C: "#cde6f8", B: "#72c2f0", S: "#3e92d4", d: "#0a2048" });
    // 右下の小さな氷片
    art(15, 14 + bob2, [
      ".WWW",
      "WWwC",
      "BSsd"
    ], { W: "#ffffff", w: "#e6f6ff", C: "#cde6f8", B: "#72c2f0", S: "#3e92d4", s: "#266eb2", d: "#0a2048" });
    // 波打ち際の泡粒
    const foam = bob >= 0 ? "#e2f8ff" : "#80cef8";
    px(5, 12 + (bob > 0 ? 1 : 0), foam);
    px(10, 12 + (bob > 0 ? 1 : 0), foam);
    px(15, 12 + (bob > 0 ? 1 : 0), foam);
    // 氷の頂のきらめき
    const sp = f % 24;
    if (sp < 4) {
      const sx = f < 24 ? 9 : 13;
      const sy = f < 24 ? 6 + bob : 7 + bob;
      dot(sx, sy, "#ffffff");
      if (sp === 1 || sp === 2) {
        dot(sx - 1, sy, "#9be4ff"); dot(sx + 1, sy, "#9be4ff");
      }
    }
  }

  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
return terr_ice_floe_8bit;
},
function(){
const bg_sunny_meadow_8bit = (() => {
  // 晴れた草原　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    // 青空グラデーション
    rect(3, 3, 18, 4, "#2c72d8");
    rect(3, 7, 18, 3, "#4898f0");
    rect(3, 10, 18, 3, "#76c0fa");
    rect(3, 13, 18, 2, "#a8dcff");
    // 丸く光る太陽
    px(6, 5, "#ffe28a"); px(5, 6, "#ffe28a"); px(7, 6, "#ffe28a"); px(6, 7, "#ffe28a");
    px(6, 6, "#ffffff");
    if (Math.sin(a * 2) > 0) px(7, 5, "#fff4ad");
    // ゆっくり流れる入道雲
    const drift = Math.floor(f * 20 / N);
    const drawCloud = (cx, cy) => {
      const pts = [[0,0],[1,0],[2,0],[3,0],[4,0],[1,-1],[2,-1],[3,-1],[2,-2]];
      for (const [ox, oy] of pts) {
        const x = 3 + ((cx + ox + drift) % 20) - 2;
        if (x >= 3 && x <= 20) px(x, cy + oy, oy === 0 && (ox === 0 || ox === 4) ? "#a8ccf0" : oy === 0 ? "#eaf4ff" : "#ffffff");
      }
    };
    drawCloud(10, 8);
    drawCloud(2, 10);
    // 羽ばたく小鳥
    const bx = 3 + ((f * 18 / N + 8) % 18);
    const flap = Math.sin(a * 4) > 0 ? -1 : 1;
    px(bx, 5, "#2c4c7c"); px(bx - 1, 5 + flap, "#2c4c7c"); px(bx + 1, 5 + flap, "#2c4c7c");
    // 遠くの淡い緑丘
    for (let x = 3; x <= 20; x++) {
      const top = 12 + Math.round(Math.sin(x * 0.4 + 0.5));
      for (let y = top; y <= 20; y++) px(x, y, y === top ? "#90d0a8" : "#68b894");
    }
    // 中景の緑丘と白い柵
    for (let x = 3; x <= 20; x++) {
      const top = 14 - Math.round(Math.sin(x * 0.35 - 0.6) * 1.1);
      for (let y = top; y <= 20; y++) px(x, y, y === top ? "#94dc5c" : y === top + 1 ? "#5ec248" : "#389c44");
    }
    for (let x = 6; x <= 11; x += 2) px(x, 13, "#fff6e2");
    px(7, 13, "#d8bfa0"); px(9, 13, "#d8bfa0");
    // 手前の明るい草原と風に揺れる花畑
    for (let x = 3; x <= 20; x++) {
      const top = 17 + Math.round(Math.sin(x * 0.45 + 1.5) * 0.7);
      for (let y = top; y <= 20; y++) px(x, y, y === top ? "#bef46c" : y === 20 ? "#1e642c" : "#308e36");
    }
    const flowers = [
      [5, 18, "#ffffff"], [8, 19, "#ff8ca8"], [11, 18, "#ffe448"],
      [14, 19, "#8cc8ff"], [17, 18, "#ff8ca8"], [19, 19, "#ffffff"]
    ];
    for (const [fx, fy, col] of flowers) {
      const sw = Math.sin(a * 2 - fx * 0.4) > 0.35 ? 1 : 0;
      px(fx + sw, fy, col);
      px(fx, fy + 1, "#1e642c");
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
return bg_sunny_meadow_8bit;
},
function(){
const bg_sunset_beach_8bit = (() => {
  // 夕焼けの海辺　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    // 紫から橙へ染まる夕焼け空
    rect(3, 3, 18, 2, "#361c5c");
    rect(3, 5, 18, 2, "#5e266c");
    rect(3, 7, 18, 2, "#9c3264");
    rect(3, 9, 18, 1, "#d64e50");
    rect(3, 10, 18, 1, "#f48238");
    rect(3, 11, 18, 1, "#ffc24c");
    // 流れる夕焼け雲
    const cx = 3 + ((f * 18 / N) % 18);
    px(cx, 6, "#f48238"); px(cx + 1, 6, "#ffc24c"); px(cx + 2, 6, "#f48238");
    // 水平線に沈む丸い太陽
    rect(8, 9, 5, 2, "#ffbe4c");
    rect(9, 8, 3, 3, "#ffe276");
    px(10, 9, "#fff8ca"); px(10, 10, "#fff8ca");
    rect(7, 11, 7, 1, "#ffca4e");
    // 夕暮れの海（水平線のくっきり区切り付き）
    rect(3, 12, 18, 1, "#8c3056");
    rect(3, 13, 18, 1, "#a84464");
    rect(3, 14, 18, 1, "#7a306a");
    rect(3, 15, 18, 1, "#4c2466");
    rect(3, 16, 18, 1, "#2a184c");
    // 海面に揺れる黄金の光の道（水平帯状で反射らしく）
    const rows = [[13, 2], [14, 3], [15, 4], [16, 2]];
    for (const [y, hw] of rows) {
      const sway = Math.round(Math.sin(y * 1.4 - a * 2) * 0.9);
      for (let dx = -hw; dx <= hw; dx++) {
        if ((dx + y + Math.floor(f / 6)) % 3 === 0 && Math.abs(dx) === hw) continue;
        const d = Math.abs(dx);
        px(10 + sway + dx, y, d <= 1 ? "#fff6be" : d === 2 ? "#ffca4e" : "#f48238");
      }
    }
    // 打ち寄せる波と砂浜
    const lap = Math.sin(a * 2) > 0.25 ? 1 : 0;
    for (let x = 3; x <= 20; x++) {
      const sh = 17 + (x > 13 ? -1 : 0);
      px(x, sh + lap, "#ffe8d6");
      for (let y = sh + 1 + lap; y <= 20; y++) {
        px(x, y, y === 20 ? "#7a402e" : x > 14 ? "#d88e56" : "#f0ba78");
      }
      if (lap) px(x, sh, "#2a184c");
    }
    // 右手のヤシの木シルエット（葉が揺れる）
    const sw = Math.sin(a) > 0.4 ? -1 : Math.sin(a) < -0.4 ? 1 : 0;
    const trunk = [[18,19],[18,18],[18,17],[18,16],[17,15],[17,14],[17,13],[16,12],[16,11],[16,10]];
    for (const [tx, ty] of trunk) px(tx, ty, "#201028");
    px(15, 11, "#6c2c46"); px(16, 14, "#6c2c46");
    const fronds = [
      [15,9],[14,9],[13,10],[12,11],
      [17,9],[18,9],[19,10],
      [15,8],[14,7],[13,7],
      [17,8],[18,7],[19,8]
    ];
    for (const [fx, fy] of fronds) px(fx + (fy <= 9 ? sw : 0), fy, "#201028");
    // 小鳥
    const bx = 4 + Math.floor((f * 10 / N) % 10);
    const flap = Math.sin(a * 4) > 0 ? -1 : 0;
    px(bx, 7, "#3a1842"); px(bx - 1, 7 + flap, "#3a1842"); px(bx + 1, 7 + flap, "#3a1842");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_sunset_beach_8bit;
},
function(){
const bg_starry_night_hill_8bit = (() => {
  // 星空の丘　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#141224";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    // 深い藍色の夜空と斜めに淡く輝く天の川
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const mw = Math.abs(y - (13 - (x - 4) * 0.48));
        if (mw < 1.3) px(x, y, "#3b5ba8");
        else if (mw < 2.5) px(x, y, "#284282");
        else px(x, y, y < 7 ? "#0d1432" : y < 12 ? "#152350" : "#1e326c");
      }
    }
    // くっきり輝く三日月
    px(7, 5, "#fffbe0"); px(6, 5, "#ffdf6c");
    px(6, 6, "#fffbe0"); px(6, 7, "#ffdf6c");
    px(7, 8, "#ffdf6c"); px(8, 8, "#fffbe0");
    // 瞬く満天の星々
    const stars = [
      [12, 4, 0, "#fffbe0"], [16, 5, 8, "#ffffff"], [19, 7, 16, "#b8e0ff"],
      [10, 7, 22, "#ffe896"], [14, 8, 4, "#ffffff"], [18, 10, 12, "#a8d4ff"],
      [4, 11, 28, "#ffffff"], [19, 12, 34, "#ffe896"], [14, 5, 18, "#b8e0ff"],
      [6, 11, 40, "#fff8d6"], [12, 11, 10, "#ffffff"], [17, 4, 24, "#ffe896"]
    ];
    for (const [sx, sy, ph, col] of stars) {
      const v = Math.sin(a * 2 + ph * 0.4);
      if (v > -0.65) px(sx, sy, v > 0.7 ? "#ffffff" : col);
    }
    // 夜空を横切る流れ星（フレーム8..22）
    if (f >= 8 && f <= 22) {
      const p = (f - 8) / 14;
      const hx = Math.round(19 - p * 11);
      const hy = Math.round(4 + p * 6);
      px(hx, hy, "#ffffff");
      px(hx + 1, hy - 1, "#ffe896");
      px(hx + 2, hy - 1, "#8cb8ff");
      px(hx + 3, hy - 2, "#3c62b4");
    }
    // 遠い山の稜線
    for (let x = 3; x <= 20; x++) {
      const top = 15 - (x > 13 ? 1 : 0);
      for (let y = top; y <= 20; y++) px(x, y, "#152044");
      px(x, top, "#345294");
    }
    // 月明かりに縁取られた手前の丘
    for (let x = 3; x <= 20; x++) {
      const top = Math.round(16 - 2.2 * Math.exp(-(((x - 10) / 6) ** 2)));
      for (let y = top; y <= 20; y++) px(x, y, y === top ? (x < 13 ? "#78a4e6" : "#3a5c9e") : "#0b1024");
    }
    // 丘の上の一本木シルエット（月光を強く受ける）
    const tx = 10;
    rect(tx, 11, 1, 4, "#090c1a");
    px(tx - 1, 14, "#090c1a"); px(tx + 1, 14, "#090c1a");
    const sw = Math.sin(a) > 0.6 ? 1 : 0;
    rect(tx - 2 + sw, 9, 5, 3, "#0c1228");
    rect(tx - 1 + sw, 8, 3, 1, "#0c1228");
    px(tx - 2 + sw, 9, "#a4c8ff");
    px(tx - 1 + sw, 8, "#c2deff");
    px(tx - 2 + sw, 10, "#6c96dc");
    px(tx, 8, "#7aa6e8");
    // 草原を漂う蛍の光
    const ff1 = Math.sin(a * 3) > -0.2;
    px(15 + Math.round(Math.sin(a)), 17, ff1 ? "#ffe878" : "#6a6c30");
    px(6 + Math.round(Math.cos(a)), 18, !ff1 ? "#d8ff90" : "#406c38");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_starry_night_hill_8bit;
},
function(){
const bg_cherry_park_8bit = (() => {
  // 桜並木の公園　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function blossom(cx, cy, rx, ry) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx / rx) ** 2 + (dy / ry) ** 2;
        if (d > 1) continue;
        let col = "#ec84aa";
        if (dy === ry || (dy > 0 && d > 0.65)) col = "#c4527e";
        else if (dy < 0 && dx < 1) col = "#ffe8f2";
        else if (dy < 1) col = "#ffb8d2";
        px(cx + dx, cy + dy, col);
      }
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    // 春の青い空
    rect(3, 3, 18, 10, "#68b4f8");
    rect(3, 3, 18, 4, "#3c88e0");
    rect(3, 11, 18, 3, "#a0d6ff");
    rect(10, 5, 4, 1, "#ffffff");
    rect(11, 4, 2, 1, "#eef6ff");
    // 緑の芝生と奥へ伸びる小道
    rect(3, 14, 18, 7, "#3c9844");
    rect(3, 18, 18, 3, "#246c34");
    for (let y = 14; y <= 20; y++) {
      const hw = 1 + Math.floor((y - 14) * 0.62);
      for (let dx = -hw; dx <= hw; dx++) {
        px(11 + dx, y, Math.abs(dx) === hw ? "#9e8064" : y < 17 ? "#e4cfa8" : "#f6ebd4");
      }
    }
    // 遠くに連なる低い桜の生け垣
    rect(7, 12, 10, 2, "#ec84aa");
    rect(8, 11, 8, 1, "#ffb8d2");
    rect(7, 13, 10, 1, "#c4527e");
    // 手前左右の幹
    rect(5, 11, 2, 9, "#4a2a28"); px(5, 11, "#2d181a"); px(6, 12, "#6e4238");
    rect(17, 11, 2, 9, "#4a2a28"); px(18, 11, "#2d181a"); px(17, 12, "#6e4238");
    // 揺れる豪華な桜のアーチ冠
    const sw = Math.sin(a) > 0.5 ? 1 : 0;
    blossom(6 + sw, 7, 4, 4);
    blossom(9 + sw, 5, 3, 2);
    blossom(17 + sw, 7, 4, 4);
    blossom(14 + sw, 5, 3, 2);
    // 芝生と小道の落ち桜
    px(4, 18, "#ffb0cc"); px(7, 19, "#ffe8f2");
    px(15, 18, "#ffb0cc"); px(12, 17, "#ffe8f2"); px(10, 19, "#ffb0cc");
    // ひらひら舞い抜ける花びら
    for (let i = 0; i < 8; i++) {
      const u = ((f + i * 6) % N) / N;
      const px0 = 3 + ((i * 11 + 18 - Math.floor(u * 18) + Math.round(Math.sin(u * TAU * 2 + i))) % 18);
      const py0 = 3 + ((i * 7 + Math.floor(u * 18)) % 18);
      px(px0, py0, i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#ffe8f2" : "#ff8ab4");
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
return bg_cherry_park_8bit;
},
function(){
const bg_cozy_library_8bit = (() => {
  // 静かな図書室　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const BOOKS = ["#c83848", "#348a5c", "#3c62b8", "#dca434", "#9852aa", "#e8d6b8"];

  function drawShelf(sx) {
    rect(sx, 3, 5, 14, "#462418");
    for (let r = 0; r < 4; r++) {
      const sy = 4 + r * 3;
      for (let i = 0; i < 4; i++) {
        px(sx + 1 + i, sy, BOOKS[(r * 3 + i + sx) % BOOKS.length]);
        px(sx + 1 + i, sy + 1, BOOKS[(r * 3 + i + sx) % BOOKS.length]);
      }
      rect(sx, sy + 2, 5, 1, "#985834");
    }
  }

  function scene(f) {
    const a = f * TAU / N;
    // 温かな壁と木の床
    rect(3, 3, 18, 14, "#643c2c");
    rect(3, 3, 18, 3, "#482a20");
    rect(3, 17, 18, 4, "#6e3c24");
    rect(3, 17, 18, 1, "#985834");
    rect(3, 20, 18, 1, "#462418");
    // 床に差す柔らかな陽だまり
    rect(9, 18, 7, 2, "#e4b664");
    rect(10, 18, 5, 1, "#f6db96");
    // 両脇の天井まで続く本棚
    drawShelf(3);
    drawShelf(16);
    // 中央の丸窓
    for (let y = 5; y <= 12; y++) {
      for (let x = 8; x <= 15; x++) {
        const d = Math.hypot(x - 11.5, y - 8.5);
        if (d <= 4.0 && d > 3.1) px(x, y, "#be7a48");
        else if (d <= 3.1) {
          if (y === 8 || x === 11) px(x, y, "#6e3c24");
          else if (y > 9) px(x, y, "#7ad45c");
          else px(x, y, y > 7 ? "#e8f6ff" : "#9ad4ff");
        }
      }
    }
    // 窓辺の小さな机と積んだ本
    rect(9, 15, 6, 1, "#be7a48");
    px(10, 16, "#462418"); px(13, 16, "#462418");
    rect(10, 14, 3, 1, "#c83848");
    rect(10, 13, 2, 1, "#348a5c");
    // 光の筋の中でふわりと舞う塵
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 8) % N) / N;
      const mx = Math.round(10 + (i % 3) * 2 + Math.sin(a * 2 + i) * 1.1);
      const my = Math.round(6 + ((i * 5 + p * 12) % 12));
      if (Math.sin(a * 2 + i) > -0.3) px(mx, my, "#fffbe0");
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
return bg_cozy_library_8bit;
},
function(){
const bg_dungeon_corridor_8bit = (() => {
  // 石造りの迷宮　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#161420";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function inside(x, y) {
    if (x < 3 || y < 3 || x > 20 || y > 20) return false;
    return !((x === 3 || x === 20) && (y === 3 || y === 20));
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function torch(tx, ty, f, ph) {
    const flick = Math.sin((f * TAU / 12) + ph);
    const top = flick > 0.2 ? 3 : 2;
    // 鉄の燭台と木の柄
    px(tx, ty + 1, "#5c341e");
    px(tx, ty + 2, "#3d415a");
    px(tx, ty + 3, "#242230");
    // 揺れるたいまつの炎
    px(tx, ty, "#ffe448");
    px(tx, ty - 1, flick > 0.4 ? "#fffbe0" : "#ff841c");
    if (top === 3) px(tx + (flick > 0.6 ? 1 : 0), ty - 2, "#e03418");
    const ey = ty - 3 - ((f + ph * 2) % 3);
    if ((f + ph) % 4 === 0 && ey >= 4) px(tx, ey, "#ffba48");
  }

  function scene(f) {
    const a = f * TAU / N;
    const flickL = 0.8 + Math.sin(a * 4) * 0.22;
    const flickR = 0.8 + Math.cos(a * 4 + 1.0) * 0.22;
    // 石レンガの通路（炎の照り返し付き）
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const dL = Math.hypot(x - 6, y - 9);
        const dR = Math.hypot(x - 17, y - 9);
        const glow = Math.max(0, 1 - dL / 6.5) * flickL + Math.max(0, 1 - dR / 6.5) * flickR;
        // 奥へ続くアーチ状の暗闇
        if (x >= 9 && x <= 14 && y >= 8 && y <= 15) {
          if (y > 8 || (x >= 10 && x <= 13)) {
            px(x, y, y > 13 ? "#141422" : "#0b0b14");
            continue;
          }
        }
        // アーチの石枠（明るめハイライト付き）
        if (x >= 8 && x <= 15 && y >= 7 && y <= 15) {
          px(x, y, y === 7 && x >= 10 && x <= 13 ? "#7c84a4" : (x + y) % 2 === 0 ? "#585e7c" : "#3d415a");
          continue;
        }
        const mortar = (y % 3 === 0) || ((x + Math.floor(y / 3) * 2) % 4 === 0);
        if (mortar) {
          px(x, y, glow > 0.45 ? "#4d2f2b" : "#181824");
        } else if (glow > 0.6) {
          px(x, y, "#b46e38");
        } else if (glow > 0.28) {
          px(x, y, "#7c4832");
        } else {
          px(x, y, y > 15 ? "#3d415a" : y < 6 ? "#282a3d" : "#3d415a");
        }
      }
    }
    // 湿った隅の苔
    px(4, 19, "#468c3e"); px(5, 19, "#1f4828"); px(4, 18, "#70ba52");
    px(19, 19, "#468c3e"); px(18, 19, "#1f4828");
    // 床の水たまり反射
    px(11, 18, "#4e72a4"); px(12, 18, flickR > 0.8 ? "#ffb458" : "#3a5684");
    // 左右のたいまつ
    torch(6, 10, f, 0);
    torch(17, 10, f, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_dungeon_corridor_8bit;
}
]);
