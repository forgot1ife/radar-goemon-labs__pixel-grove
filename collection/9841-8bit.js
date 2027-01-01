window.pixelBatch("9841-8bit",[
function(){
const veh_excavator_yellow_8bit = (() => {
  // 黄色いショベルカー　12fps・36コマ
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    Y: "#ffc81e", y: "#d9860c", I: "#fff08a", B: "#55c4ff", b: "#1f6cc0", W: "#ffffff",
    T: "#4b4460", t: "#322b43", s: "#b4bed8", A: "#554e6c", a: "#9a93b4", m: "#cfcbe0"
  };
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  // 手前の部品は、下の絵との境目に輪郭を入れてから重ねる
  function part(cells) {
    for (const [x, y] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(y + dy) * S + x + dx]) px(x + dx, y + dy, K);
      }
    }
    for (const [x, y, c] of cells) px(x, y, c);
  }
  function beam(cells, x0, y0, x1, y1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      cells.push([x, y, P.a], [x + 1, y, P.A], [x, y + 1, P.A], [x + 1, y + 1, P.A]);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function scene(f) {
    const u = (1 - Math.cos(f * Math.PI * 2 / N)) / 2;
    const elbowY = Math.round(8 - 4 * u);
    const tipY = Math.round(14 - 4 * u);

    // 排気の煙と煙突
    const p = f % 12;
    art(3, 6 - Math.floor(p / 4), p < 8 ? ["mm", "mm"] : ["m"]);
    art(3, 9, ["aA", "aA"]);

    // 運転席
    art(6, 6, [
      "IYYYYY.",
      "YBBBWY.",
      "YBBWBYY",
      "YBWBbYY",
      "YbbbbYY"
    ]);
    // 回転ボディ
    art(2, 11, [
      ".IIIIYYYYYY.",
      "IYYYYYYYYYYY",
      "YYtYtYYYYYYY",
      "YYtYtYYYyyyy",
      "yyyyyyyyyyyy",
      "YttYYttYYttY"
    ]);
    // キャタピラ
    art(2, 17, [
      ".TTTTTTTTTT.",
      "TTssTTssTTsT",
      "TTstTTstTTsT",
      ".TTTTTTTTTT."
    ]);
    for (let x = 3; x <= 12; x++) {
      if ((x + Math.floor(f / 2)) % 3 === 0) { px(x, 17, P.a); px(15 - x, 20, P.a); }
    }

    const boom = [];
    beam(boom, 11, 12, 15, elbowY);
    beam(boom, 15, elbowY, 18, tipY);
    part(boom);
    px(15, elbowY + 1, P.s);

    const bucket = [];
    ["..AAA", ".aAAA", "aAAAA", "W.W.W"].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") bucket.push([16 + i, tipY + 1 + j, P[row[i]]]);
      }
    });
    part(bucket);
    px(18, tipY + 1, P.s);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return veh_excavator_yellow_8bit;
},
function(){
const veh_red_motorcycle_8bit = (() => {
  // 赤いオートバイ　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#f02a34", r: "#a80f30", I: "#ff8f7a", T: "#4b4460", s: "#b9c4de", h: "#716a8a",
    W: "#ffffff", Y: "#ffd62e", y: "#f29a12", A: "#5a536e", a: "#9a94b2"
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  // 手前の部品は、下の絵との境目に輪郭を入れてから重ねる
  function part(x, y, rows) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (P[row[i]]) cells.push([x + i, y + j, P[row[i]]]);
    });
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) px(cx + dx, cy + dy, K);
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  // 銀色のリムの切れ目が回って見える車輪
  const GAP = [[3, 1], [5, 2], [6, 3], [5, 5], [4, 6], [2, 5], [1, 4], [2, 2]];
  function wheel(x, y, f) {
    art(x, y, [
      "..TTTT..",
      ".TssssT.",
      "TssTTssT",
      "TsTHHTsT",
      "TsTHHTsT",
      "TssTTssT",
      ".TssssT.",
      "..TTTT.."
    ]);
    for (const k of [f % 8, (f + 4) % 8]) px(x + GAP[k][0], y + GAP[k][1], P.T);
  }

  function scene(f) {
    const dy = f % 4 < 2 ? 0 : 1;
    wheel(2, 13, f);
    wheel(13, 13, f);

    // 前後の支柱
    for (let i = 0; i <= 6; i++) px(15 + Math.round(i / 3), 10 + dy + Math.round(i * (6 - dy) / 6), P.W);
    px(6, 16, P.a); px(7, 15, P.a); px(8, 14, P.a);

    // エンジン
    part(9, 12 + dy, [
      "aaaaA",
      "AsAsA",
      "aAaAa",
      ".AAA."
    ]);
    // 斜め上に伸びる銀色のマフラー
    part(3, 12 + dy, [
      "WWW....",
      "sWWWWWW",
      "....sss"
    ]);
    // 後ろと前の泥よけ
    part(3, 9 + dy, ["IRRR", "r..."]);
    part(15, 12, ["IRRR.", "...rr"]);
    // 黒いシート
    part(5, 9 + dy, [
      "aaaaa.",
      ".TTTTT"
    ]);
    // 赤いタンクと側面カバー
    part(8, 8 + dy, [
      "...IIIR.",
      "..IWRRRR",
      ".RRRRRRr",
      "RRRRrrr.",
      "rrr....."
    ]);
    // ハンドルとライト
    part(12, 5 + dy, [
      "TTA..",
      "..A..",
      "...A."
    ]);
    part(16, 8 + dy, [
      "ssY.",
      "sYWY",
      ".yyy"
    ]);
    if (f % 12 < 3) post.push([20, 9 + dy, "#fff6b0"], [20, 7 + dy, "#fff6b0"]);

    // 走っている風
    for (let k = 0; k < 2; k++) {
      const x = 7 - ((f + k * 6) % 12) % 6;
      post.push([x, 4 + k * 2, "#55b4ff"], [x + 1, 4 + k * 2, "#55b4ff"], [x + 2, 4 + k * 2, "#a6d8ff"]);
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
return veh_red_motorcycle_8bit;
},
function(){
const veh_electric_scooter_8bit = (() => {
  // 電動キックボード　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    B: "#1e9cff", b: "#0f5cc0", I: "#8fdcff", T: "#4b4460", s: "#8f99b8", H: "#d9e2f5",
    W: "#ffffff", Y: "#fff27a", R: "#ff3b4e", A: "#514a68", a: "#918aac"
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  const RING = [[2, 1], [3, 1], [4, 2], [4, 3], [3, 4], [2, 4], [1, 3], [1, 2]];
  function wheel(x, y, f) {
    art(x, y, [
      ".TTTT.",
      "TTssTT",
      "TsHHsT",
      "TsHHsT",
      "TTssTT",
      ".TTTT."
    ]);
    for (const k of [0, 4]) {
      const [i, j] = RING[(f + k) % 8];
      px(x + i, y + j, P.W);
    }
  }

  function scene(f) {
    const dy = f % 8 < 4 ? 0 : 1;
    // 足を乗せる黒い板と青いライン
    art(7, 16 + dy, [
      "BBBBBBBBB",
      "AAAAAAAAA"
    ]);
    px(8 + (f % 8), 16 + dy, P.I);
    wheel(2, 15, f);
    wheel(15, 15, f);
    // 泥よけ
    art(3, 14 + dy, ["IBBBb", "....b"]);
    art(15, 14 + dy, ["IBBBb"]);
    px(2, 14 + dy, P.R);
    // ハンドル柱
    for (let y = 5; y <= 13 + dy; y++) {
      const x = 14 + Math.floor((y - 5) / 3.2);
      px(x, y + (dy && y === 5 ? 1 : 0), P.a);
      px(x + 1, y, y >= 9 && y <= 11 ? P.B : P.A);
    }
    art(11, 3 + dy, [
      "BIaaaBI",
      "bbAAAbb"
    ]);
    // 前ライト
    const glow = f % 12 < 6;
    art(17, 7 + dy, ["YW", "WW"]);
    if (glow) {
      post.push([20, 7 + dy, "#ffe23a"], [21, 7 + dy, "#ffe23a"], [20, 5 + dy, "#ffe23a"], [20, 9 + dy, "#ffe23a"], [21, 10 + dy, "#ffe23a"]);
    } else {
      post.push([20, 8 + dy, "#ffe23a"]);
    }
    // 走行の風
    for (let k = 0; k < 2; k++) {
      const x = 8 - ((f + k * 4) % 8) * 3 / 4 | 0;
      post.push([x, 8 + k * 3, "#55b4ff"], [x + 1, 8 + k * 3, "#55b4ff"], [x + 2, 8 + k * 3, "#a6d8ff"]);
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
return veh_electric_scooter_8bit;
},
function(){
const veh_passenger_jet_8bit = (() => {
  // 白い旅客機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", S: "#b4c4e6", w: "#cbd8f2", B: "#1f74e6", b: "#124a9e", I: "#5fc0ff",
    N: "#2390f0", k: "#1d3668", K: K
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  function scene(f) {
    const dy = Math.round(Math.sin(f * Math.PI / 24) * 1);
    const ox = 2, oy = 5 + dy;
    art(ox, oy, [
      ".IB................",
      ".IBB......www......",
      "..IBB....wwwBI.....",
      "..IBBB..wwww.......",
      "..bBBBWWWWWWWWW....",
      ".WWWWWWWWWWWWWWkkW.",
      "WWWWNWNWNWNWNWWkkWW",
      "SSWWWWKKKKKKWWWWWWW",
      ".SSSSKIIBBBKSSSSSS.",
      ".wwwKIBBBKKKKKK....",
      "SSSKIBBbKBWWWWIK...",
      "...KIBbK.KSSSSkK...",
      "..KIBbK...KKKKK....",
      "..bbb.............."
    ]);
    // 機体を走る光
    const sx = (f % 24) - 1;
    for (let j = 4; j <= 8; j++) {
      const x = sx + 8 - j;
      const i = (oy + j) * S + ox + x;
      if (x >= 0 && x < 19 && g[i] === P.W) g[i] = "#d6f3ff";
      if (x >= 0 && x < 19 && g[i] === P.S) g[i] = "#e4f0ff";
    }
    // 流れる空の風
    const lines = [[3, 0, 3], [19, 12, 3], [20, 30, 2]];
    for (const [y, off, len] of lines) {
      const head = 18 - ((f + off) % 24) * 2 / 3 | 0;
      for (let k = 0; k < len; k++) {
        const x = head + k;
        if (x >= 2 && x <= 20 && !g[y * S + x] && !g[(y - 1) * S + x] && !g[(y + 1) * S + x]) post.push([x, y, "#5ab8ff"]);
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
return veh_passenger_jet_8bit;
},
function(){
const veh_pirate_ship_mini_8bit = (() => {
  // 小さな海賊船　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#ff3442", r: "#b0102e", M: "#8a4c22", y: "#a8642c", W: "#ffffff", s: "#bccbe8",
    k: "#3a2d50", H: "#c4762e", h: "#8c4818", o: "#ffd348", C: "#36b4ff", c: "#1566c8", F: "#e4f8ff"
  };
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  // 帆は右へふくらみ、下端を影にする
  function sail(x0, y0, widths) {
    widths.forEach((w, j) => {
      for (let i = 0; i < w; i++) {
        px(x0 + i, y0 + j, j === widths.length - 1 || i >= w - 1 ? P.s : P.W);
      }
      px(x0 - 1, y0 + j, K);
      px(x0 + w, y0 + j, K);
    });
  }

  function scene(f) {
    const a = f * Math.PI * 2 / N;
    const dy = Math.sin(a) > 0.25 ? 1 : 0;
    const puff = Math.sin(a * 2) > 0 ? 1 : 0;

    // 帆柱と赤い旗
    for (let y = 2; y <= 14; y++) px(11, y + dy, P.M);
    const wave = Math.floor(f / 4) % 2;
    art(12, 2 + dy, wave ? ["RRR..", "RRRRR"] : ["RRRR.", "RRRrr"]);

    for (let x = 7; x <= 15; x++) px(x, 4 + dy, P.y);
    sail(8, 5 + dy, [7, 7 + puff]);
    for (let x = 5; x <= 17; x++) px(x, 7 + dy, P.y);
    sail(6, 8 + dy, [11, 11 + puff, 12 + puff, 12 + puff, 11]);
    // どくろ印
    art(9, 8 + dy, [".kkk.", "kWkWk", "kkkkk", ".k.k."]);

    // 船尾が高い木の船体
    art(2, 12 + dy, [
      "ooo................",
      "HHH......M.......o.",
      "HoHHHHHHHHHHHHHHHHH",
      "HHHHoHHHoHHHoHHHHH.",
      ".hHHHHHHHHHHHHHHh..",
      "..hhhhhhhhhhhhhh..."
    ]);

    // 流れる青い波
    const shift = Math.floor(f / 4);
    for (let x = 2; x <= 20; x++) {
      const p = (x + shift) % 6;
      const top = p < 3 ? 18 : 19;
      for (let y = top; y <= 20; y++) px(x, y, y === top ? (p === 0 || p === 1 ? P.F : P.C) : y === 20 ? P.c : P.C);
      px(x, top - 1, K);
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
return veh_pirate_ship_mini_8bit;
},
function(){
const veh_space_capsule_8bit = (() => {
  // 宇宙探査ロケット　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", S: "#aebbdc", D: "#4c4466", d: "#7a72a0", C: "#36b4ff", c: "#a8e8ff",
    R: "#f0323c", Y: "#fff27a", O: "#ff9a16", o: "#f24a12", M: "#f4f6ff", m: "#b9c2de"
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  // 丸い白煙（下側に影を付け、手前の煙との境目を残す）
  function puff(cx, cy, r) {
    const cells = [];
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + r * 0.6 && y <= 20) {
          cells.push([x, y, y > cy ? P.m : P.M]);
        }
      }
    }
    for (const [x, y, c] of cells) px(x, y, c);
  }

  function scene(f) {
    const dx = [0, 0, 1, 1, 0, 0][f % 6];
    const flick = [0, 1, 2, 1][f % 4];

    // 噴射炎
    art(9 + dx, 14, [
      "oOYYOo",
      "oOYYOo",
      ".OYYO.",
      flick > 0 ? ".oOOo." : "..OO..",
      flick > 1 ? "..oo.." : "......"
    ]);

    // 機体
    art(7 + dx, 2, [
      "....DD....",
      "...dDDD...",
      "...WWWS...",
      "..WWWWWS..",
      "..WDccDS..",
      "..WDcCDS..",
      "..WWDDSS..",
      "..dDDDDD..",
      "..WWWWWS..",
      ".DWRRWWSD.",
      "dDWWWWWSDD",
      "dD.DDDD.DD"
    ]);

    // 噴き出す白煙
    const t = (f % 12) / 12;
    const grow = f % 12 < 6 ? 0 : 1;
    puff(6 - Math.round(t), 18, 2);
    puff(17 + Math.round(t), 18, 2);
    puff(8 - grow, 19, 1 + grow);
    puff(15 + grow, 19, 1 + grow);

    // 流れ落ちる風の筋
    const streaks = [[4, 0], [19, 9], [3, 15], [20, 20]];
    for (const [x, off] of streaks) {
      const y = 3 + ((f + off) % 12);
      post.push([x, y, "#5ab8ff"], [x, y - 1, "#a6d8ff"]);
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
return veh_space_capsule_8bit;
},
function(){
const nat_daisy_yellow_8bit = (() => {
  // 黄色いデイジー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    Y: "#ffe02e", I: "#fff9a8", y: "#f0a818", O: "#ff8616", o: "#b84a08", c: "#ffc04a",
    G: "#3cb84a", g: "#1e7a3c", l: "#8ee05a"
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  function scene(f) {
    const sway = Math.sin(f * Math.PI / 24);
    const hx = Math.round(sway * 1.2);

    // 茎と葉
    for (let y = 13; y <= 20; y++) {
      const x = 11 + Math.round(hx * (20 - y) / 7);
      px(x, y, P.G); px(x + 1, y, P.g);
    }
    art(5, 15, ["ll....", "lGGl..", ".GGGGG", "..gggg"]);
    art(13, 16, ["...ll", ".GGGG", "GGGg.", "gg..."]);

    // 細長い花びらと丸い花芯
    art(5 + hx, 2, [
      ".....III.....",
      "..II.YYY.II..",
      "..IYY.Y.YYY..",
      "...YYyYyYY...",
      ".II.yoooy.II.",
      "IYYYocOOoYYYI",
      "IYY.oOOOo.YYI",
      "YYYYoOOOoYYYY",
      ".yy.yoooy.yy.",
      "...YYyYyYY...",
      "..YYY.Y.YYy..",
      "..yy.YYY.yy..",
      ".....yyy....."
    ]);
    // 花びらを順に照らす光
    const shine = [[11, 3], [15, 4], [16, 8], [14, 11], [11, 13], [7, 11], [6, 8], [8, 4]][Math.floor(f / 6)];
    px(shine[0] + hx, shine[1], "#ffffff");
    if (f % 24 < 8) {
      const x = f < 24 ? 19 : 3, y = f < 24 ? 3 : 10;
      post.push([x, y, "#ffb412"]);
      if (f % 24 >= 2 && f % 24 < 6) post.push([x - 1, y, "#ffb412"], [x + 1, y, "#ffb412"], [x, y - 1, "#ffb412"], [x, y + 1, "#ffb412"]);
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
return nat_daisy_yellow_8bit;
},
function(){
const nat_red_poppy_8bit = (() => {
  // 赤いポピー　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#f4282e", P: "#ff8070", r: "#b80c30", d: "#86082a", k: "#261226", m: "#6e3c74",
    G: "#3cb450", g: "#1e743c", l: "#90dc5c"
  };
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  const HEAD = [
    "....PPPPPPP....",
    "..dPRRRRRRRPd..",
    ".PPdRRRRRRRdPP.",
    "PPRRdRRRRRdRRRr",
    "PRRRRdkkkdRRRRr",
    "RRRRRkkmkkRRRRr",
    "RRRRRkmkmkRRRrr",
    "rRRRRdkkkdRRRrr",
    ".rRRdRRRRRdRrr.",
    "..rdRRRRRRRdr..",
    "....rrrrrrr...."
  ];

  function scene(f) {
    const a = f * Math.PI / 16;
    const hx = Math.round(Math.sin(a) * 0.9);

    // 細い茎と葉
    for (let y = 13; y <= 20; y++) {
      const x = 11 + Math.round(hx * (20 - y) / 7);
      px(x, y, P.G); px(x + 1, y, P.g);
    }
    art(5, 15, ["ll....", ".GGl..", "..GGGG", "....gg"]);
    art(13, 17, ["...ll", ".GGG.", "GGg..", "g...."]);

    // 薄い花びらは左右交互に持ち上がり、花全体も風で弾む
    const bob = Math.cos(a * 2) > 0.6 ? 1 : 0;
    const flapL = Math.sin(a * 2) > 0.3 ? -1 : 0;
    const flapR = Math.sin(a * 2) < -0.3 ? -1 : 0;
    HEAD.forEach((row, j) => {
      const dx = j < 3 ? Math.max(-1, Math.min(1, hx + Math.round(Math.sin(a * 2 - j * 0.4) * 0.7))) : hx;
      for (let i = 0; i < row.length; i++) {
        if (!P[row[i]]) continue;
        const lift = i < 4 ? flapL : i > 10 ? flapR : 0;
        px(4 + dx + i, 3 + j + bob + lift, P[row[i]]);
        if (lift && j > 6) px(4 + dx + i, 3 + j + bob, P[row[i]]);
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return nat_red_poppy_8bit;
},
function(){
const nat_blue_forget_me_not_8bit = (() => {
  // 青い忘れな草　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    B: "#4ab4ff", I: "#b4e8ff", b: "#2478e0", Y: "#ffe436", y: "#f49a10",
    G: "#3cb450", g: "#1e743c", l: "#90dc5c", V: "#b48cf0"
  };
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  // 小花どうしの境目は濃い青で区切る
  function floret(x, y) {
    const rows = [
      ".I.B.",
      "IIBBB",
      ".BYB.",
      "BByBb",
      ".b.b."
    ];
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (P[row[i]]) cells.push([x + i, y + j, P[row[i]]]);
    });
    for (const [cx, cy] of cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (g[(cy + dy) * S + cx + dx]) px(cx + dx, cy + dy, "#16336e");
      }
    }
    for (const [cx, cy, c] of cells) px(cx, cy, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const s = (ph) => Math.round(Math.sin(a + ph) * 0.9);

    // 茎と葉
    for (let y = 9; y <= 20; y++) { px(11, y, P.g); px(12, y, P.G); }
    for (let x = 8; x <= 15; x++) { px(x, 13, P.g); px(x, 14, P.G); }
    art(3, 16, ["ll.....", "lGGGl..", ".GGGGG.", "..ggggg"]);
    art(14, 16, [".....ll", "..lGGGl", ".GGGGG.", "ggggg.."]);

    // つぼみ
    art(5 + s(2.0), 3, ["VV", "VV"]);
    art(17 + s(0.6), 2, ["II", "BB"]);

    // 小花の房
    floret(9 + s(0), 3);
    floret(4 + s(1.4), 6);
    floret(14 + s(0.5), 6);
    floret(9 + s(0.8), 9);
    floret(3 + s(2.4), 12);
    floret(15 + s(1.0), 12);

    // 瞬き
    const spots = [[11, 5, 0], [17, 14, 1.0], [6, 8, 1.4], [11, 11, 0.8]];
    const k = Math.floor(f / 12);
    if (f % 12 < 5) {
      const [x, y, ph] = spots[k];
      px(x + s(ph), y, "#ffffff");
      if (f % 12 >= 1 && f % 12 < 4) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + s(ph) + dx, y + dy, "#e8faff");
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
return nat_blue_forget_me_not_8bit;
},
function(){
const nat_dandelion_yellow_8bit = (() => {
  // 黄色いたんぽぽ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    Y: "#ffd018", I: "#fff47a", y: "#f29a08", o: "#c96a04",
    G: "#42b83c", g: "#1c7034", l: "#9ae04c", s: "#2c9440"
  };
  let g = [];

  function px(x, y, c) {
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, P[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const hx = Math.round(Math.sin(a) * 1.2);
    const leaf = Math.sin(a - 1.0) > 0.4 ? 1 : 0;

    // 茎
    for (let y = 11; y <= 20; y++) {
      const x = 11 + Math.round(hx * (20 - y) / 9);
      px(x, y, P.l); px(x + 1, y, P.s);
    }
    // ギザギザの葉
    art(3, 13 - leaf, [
      "l........",
      "lG.......",
      ".GG.l....",
      "..GGGG...",
      "lGGgggG..",
      "...GGggGl",
      "....lGGgG",
      ".......gg"
    ]);
    art(12, 13 + leaf - 1, [
      "........l",
      ".......lG",
      "....l.GG.",
      "...GGGG..",
      "..GgggGGl",
      "lGggGG...",
      "GgGGl....",
      "gg......."
    ]);
    // がく
    art(8 + hx, 11, ["g.sGGs.g", ".gsssg.."]);

    // 細かい花びらを重ねた丸い花
    art(5 + hx, 2, [
      "...Y.Y.Y.....",
      "..YIYIYIYY...",
      ".YIIIyIYIYYY.",
      "YYIyIIIyIyYY.",
      ".IIIyIyIIYyYY",
      "YIyIIyIyyIyY.",
      ".YYyIyIyyyyYy",
      "YyyoyYyoyyoy.",
      ".yoyyoyyoyoy.",
      "...o.ooo.o..."
    ]);
    // 花びらのきらめき
    const spark = [[9, 4], [14, 6], [8, 7], [12, 3]];
    const k = Math.floor(f / 12);
    if (f % 12 < 6) {
      const [x, y] = spark[k];
      px(x + hx, y, "#ffffff");
      if (f % 12 >= 2 && f % 12 < 4) { px(x + hx - 1, y, P.I); px(x + hx + 1, y, P.I); }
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
return nat_dandelion_yellow_8bit;
}
]);
