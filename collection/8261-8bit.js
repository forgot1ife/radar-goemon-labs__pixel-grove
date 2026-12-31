window.pixelBatch("8261-8bit",[
function(){
const electric_twin_pie_maker_8bit = (() => {
  // 二つ穴パイ焼き器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function M(x, y, rows, pal) {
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const C = { H: "#fffaec", C: "#f8e4bc", c: "#d8b07c", s: "#a87c54" };
    // 開いた蓋
    M(3, 3, [
      "..HHHHHHHHHHHHH..",
      ".HCCCCCCCCCCCCCc.",
      "HCbbbbbbbbbbbbbCc",
      "HCbbbbbbbbbbbbbCc",
      "HCbbbbbbbbbbbbbCc",
      "ccccccccccccccccc",
      ".ss...........ss."
    ], Object.assign({ b: "#6a4050" }, C));
    for (const x of [7, 15]) {
      E(x, 5.5, 3, 2.2, "#c4cce0");
      E(x, 5.5, 1.8, 1.2, "#8890b0");
      px(x - 1, 5, "#ffffff");
    }
    R(3, 10, 17, 1, "#4a2c38");
    // 本体
    M(2, 12, [
      ".HHHHHHHHHHHHHHHHH.",
      "HCCCCCCCCCCCCCCCCCc",
      "HCCCCCCCCCCCCCCCCCc",
      "ccccccccccccccccccc",
      "HCCCCCCCCCCCCCCCCCc",
      "HCCCCCCCCCCCCCCCCCc",
      ".sssssssssssssssss.",
      "..KK...........KK.."
    ], Object.assign({ K: "#4a3850" }, C));
    // こんがり丸パイ
    for (const x of [7, 15]) {
      E(x, 12, 3.8, 2.6, "#6a3a1c");
      E(x, 11.6, 3, 2, "#e89420");
      E(x, 11, 2.2, 1.2, "#ffc040");
      px(x - 1, 11, "#ffe890"); px(x + 1, 12, "#b05c10"); px(x - 1, 12, "#b05c10"); px(x + 1, 10, "#b05c10");
    }
    // 加熱ランプと操作つまみ
    const on = f % 16 < 10;
    R(10, 17, 3, 2, on ? "#ff3830" : "#a81c28");
    px(10, 17, on ? "#ffd0c0" : "#e05050");
    R(5, 17, 2, 1, "#8a90ac"); R(16, 17, 2, 1, "#8a90ac");
    for (const [x, ph] of [[7, 0], [15, 9]]) {
      for (let k = 0; k < 5; k++) {
        const p = (k * 2 + 24 - (f + ph) % 24) % 10;
        if (p > 6) continue;
        const y = 9 - k;
        if (y >= 2) dot(x + Math.round(Math.sin(k * 1.4 - f * TAU / 24 + ph)), y, k > 2 ? "#c4bce0" : "#ffffff");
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
return electric_twin_pie_maker_8bit;
},
function(){
const pocket_brass_watercolor_tin_8bit = (() => {
  // 真鍮の極小絵の具箱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const P = { H: "#fff4a8", G: "#f8c428", g: "#c8880c", d: "#80500c" };
    // 開いた蓋
    M(3, 3, [
      ".HHHHHHHHHHHHHHH.",
      "HGggggggggggggggG",
      "HgggggggggggggggG",
      "HgggggggggggggggG",
      "HgggggggggggggggG",
      "HgggggggggggggggG",
      "HGGGGGGGGGGGGGGGg",
      "..dd.........dd.."
    ], P);
    // 蓋裏をすべる光
    const s = (f % 24) - 3;
    for (let j = 0; j < 5; j++) for (let k = 0; k < 2; k++) {
      const x = 4 + s + k - j + 2;
      if (x >= 4 && x <= 18) px(x, 4 + j, k ? "#ffe060" : "#fff8c8");
    }
    M(2, 11, [
      "HHHHHHHHHHHHHHHHHHH",
      "Hdddddddddddddddddg",
      "Hdddddddddddddddddg",
      "Hdddddddddddddddddg",
      "Hdddddddddddddddddg",
      "Hdddddddddddddddddg",
      "Hdddddddddddddddddg",
      "GGGGGGGGGGGGGGGGGGg",
      ".ggggggggHHggggggg."
    ], P);
    const paint = [["#ec2c34", "#ff9080"], ["#ff8a18", "#ffc878"], ["#ffe020", "#fffcb0"], ["#30b848", "#98f090"],
      ["#10bcc8", "#90f4f4"], ["#2868e8", "#88b4ff"], ["#9040d0", "#d498ff"], ["#a85428", "#e09868"]];
    paint.forEach(([c, h], i) => {
      const x = 3 + (i % 4) * 4 + 1, y = 12 + Math.floor(i / 4) * 3;
      R(x - 1, y, 3, 2, c);
      px(x - 1, y, h);
      const t = (f + 48 - i * 6) % 48;
      if (t < 4) { px(x, y, "#ffffff"); px(x - 1, y, "#ffffff"); }
    });
    const t = f % 24;
    if (t < 6) spark(18, 3, t, "#ffffff", "#fff4a8");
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
return pocket_brass_watercolor_tin_8bit;
},
function(){
const antique_map_flat_file_8bit = (() => {
  // 古地図の浅引出し棚　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f % 48;
    const o = t < 8 ? 0 : t < 12 ? 1 : t < 34 ? 2 : t < 38 ? 1 : 0;
    R(2, 3, 19, 2, "#a8663a");
    R(2, 3, 19, 1, "#d8945c");
    // 六段の薄引出し
    for (let i = 0; i < 6; i++) {
      const y = 5 + i * 2;
      R(3, y, 17, 1, "#8a4a2a");
      R(3, y + 1, 17, 1, "#3c1c14");
      px(3, y, "#b87048");
      R(10, y, 3, 1, "#ffc830");
      px(10, y, "#fff4a8");
    }
    R(10, 5 + (Math.floor(f / 4) % 6) * 2, 3, 1, "#fff8d0");
    R(2, 17, 19, 2, "#6a341c");
    R(2, 17, 19, 1, "#a8663a");
    R(3, 19, 2, 2, "#5a2c18"); R(18, 19, 2, 2, "#5a2c18");
    // 二段目が開いて古地図が覗く
    if (o) {
      R(3, 7, 17, o + 1, "#f4dca4");
      for (let x = 4; x < 19; x++) if (x % 5 === 1) px(x, 7, "#b88448");
      px(6, 8, "#3c9cb0"); px(7, 8, "#3c9cb0"); px(14, 7, "#c84830"); px(15, 8, "#8aa040"); px(16, 8, "#8aa040");
      R(2, 7 + o + 1, 19, 1, "#d8945c");
      R(2, 7 + o + 2, 19, 1, "#4a2416");
      R(10, 7 + o + 1, 3, 1, "#ffd840");
    }
    if (o === 2 && t < 24) spark(17, 7, (t - 12) % 6, "#ffffff", "#fff4a8");
    // 天板の小物
    R(5, 2, 4, 1, "#f4dca4");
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
return antique_map_flat_file_8bit;
},
function(){
const vintage_wire_recorder_8bit = (() => {
  // 古典ワイヤー録音機　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function M(x, y, rows, pal) {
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    M(2, 11, [
      ".LLLLLLLLLLLLLLLLL.",
      "LGGGGGGGGGGGGGGGGGg",
      "LGGGGGGGGGGGGGGGGGg",
      "LGkkkkkkkkGGGGGGGGg",
      "LGBBBBBBBBGGGGGGGGg",
      "LGkkkkkkkkGGGGGGGGg",
      "LGBBBBBBBBGGGGGGGGg",
      "LGGGGGGGGGGGGGGGGGg",
      ".ggggggggggggggggg.",
      "..KK...........KK.."
    ], { L: "#78c488", G: "#2c7a50", g: "#1c5038", k: "#123428", B: "#b89858", K: "#3a3048" });
    // つまみと録音灯
    for (const x of [13, 17]) { R(x, 16, 2, 2, "#d8e0f0"); px(x + 1, 17, "#6a7490"); }
    const on = f % 12 < 7;
    R(15, 13, 2, 2, on ? "#ff3428" : "#8c1820");
    if (on) px(15, 13, "#ffc8b8");
    // 走る鋼線
    R(6, 2, 11, 1, "#d8e0f0");
    for (let x = 6; x < 17; x++) if ((x - Math.floor(f / 2) + 48) % 4 === 0) px(x, 2, "#ffffff");
    // 二つの銀リール
    const q = f * TAU / 24;
    for (const cx of [6, 16]) {
      E(cx, 6.5, 3.8, 3.8, "#d4def0");
      for (let y = 3; y <= 10; y++) for (let x = cx - 3; x <= cx + 3; x++) {
        const d = Math.hypot(x - cx, y - 6.5);
        const u = (((Math.atan2(y - 6.5, x - cx) - q) % (TAU / 3)) + TAU / 3) % (TAU / 3);
        if (d > 0.8 && d < 3 && u < TAU / 6) px(x, y, "#46527c");
      }
      R(cx, 6, 1, 2, "#ffb428");
    }
    R(10, 9, 3, 2, "#9aa4c0"); px(10, 9, "#eef4ff");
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
return vintage_wire_recorder_8bit;
},
function(){
const bus_overhead_pantograph_8bit = (() => {
  // バス充電ゲート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function M(x, y, rows, pal) {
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const d = Math.round((1 - Math.cos(f * TAU / 48)) / 2 * 3);
    // 青い逆L字の門
    R(2, 3, 3, 17, "#1c64d8"); R(2, 3, 1, 17, "#68b4ff");
    R(2, 2, 17, 3, "#1c64d8"); R(2, 2, 17, 1, "#68b4ff");
    R(4, 5, 1, 2, "#1c64d8");
    R(3, 8, 1, 4, "#b8f4ff");
    R(2, 20, 4, 1, "#8890ac");
    // 充電腕
    const hy = 7 + d;
    L(13, 5, 15, 5 + Math.floor((d + 1) / 2), "#e8f0fc");
    L(15, 5 + Math.floor((d + 1) / 2), 13, hy, "#98a8c4");
    R(10, hy, 8, 1, "#e8f0fc");
    R(11, hy + 1, 6, 1, "#6a7898");
    // バス
    M(6, 12, [
      ".wwwwwwwwwwwww.",
      "wWWWWWWWWWWWWWw",
      "WbbbWbbbWbbbWbW",
      "WbBbWbBbWbBbWbW",
      "WWWWWWWWWWWWWWy",
      "tttttttttttttty",
      "tKKKttttttKKKtt",
      ".KsK......KsK.."
    ], { w: "#c8d4e8", W: "#ffffff", b: "#24407c", B: "#78c8ff", t: "#20b888", K: "#2c2438", s: "#c8d4e8", y: "#ffd030" });
    const gx = 7 + Math.floor(f / 3) % 16;
    if (gx < 19) { px(gx, 14, "#ffffff"); px(gx - 1, 15, "#ffffff"); }
    // 接触の蒼い光
    if (d >= 2) {
      const t = Math.floor(f / 3) % 2;
      for (const [x, y] of t ? [[9, hy + 1], [18, hy], [10, hy - 1], [19, hy - 2]] : [[9, hy - 1], [18, hy + 1], [8, hy], [17, hy - 2]]) dot(x, y, "#28d8ff");
      px(13, hy + 1, "#a0f8ff"); px(14, hy + 1, "#a0f8ff");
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
return bus_overhead_pantograph_8bit;
},
function(){
const pythagorean_water_wheel_8bit = (() => {
  // 三平方の水盤　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const t = f % 48;
    const ease = u => u * u * (3 - 2 * u);
    let q = 0, big = 0;
    if (t < 14) big = ease(Math.max(0, t - 3) / 11);
    else if (t < 24) { big = 1; q = ease((t - 14) / 10) * Math.PI; }
    else if (t < 38) { q = Math.PI; big = 1 - ease(Math.max(0, t - 27) / 11); }
    else { q = Math.PI + ease((t - 38) / 10) * Math.PI; }
    const cs = Math.cos(q), sn = Math.sin(q);
    const groups = [[], [], []];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const dx = x - 11, dy = y - 11, r = Math.hypot(dx, dy);
      if (r > 9.6) continue;
      const u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
      px(x, y, r > 8.6 ? (dx + dy < 0 ? "#f0b868" : "#8a4c20") : "#c07c38");
      const inSq = (ox, oy, ax, ay, bx, by) => {
        const a = ((u - ox) * ax + (v - oy) * ay) / (ax * ax + ay * ay);
        const b = ((u - ox) * bx + (v - oy) * by) / (bx * bx + by * by);
        return a >= -0.02 && a <= 1.02 && b >= -0.02 && b <= 1.02;
      };
      if (v > 0.45 && inSq(-3.6, 0.6, 7.2, 0, 0, 6.6)) groups[0].push([x, y]);
      else if (inSq(-3.6, -0.2, 2.6, -3.5, -3.5, -2.6)) groups[1].push([x, y]);
      else if (inSq(3.6, -0.2, -4.6, -3.5, 3.5, -4.6)) groups[2].push([x, y]);
      else if (v <= 0.45 && v >= -3.9 && u >= -3.6 - v * 0.75 && u <= 3.6 + v * 1.31) px(x, y, "#ffcc28");
    }
    groups.forEach((cells, i) => {
      const frac = i === 0 ? big : 1 - big;
      cells.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
      const n = Math.round(cells.length * frac);
      cells.forEach(([x, y], k) => px(x, y, k < n ? (k >= n - 3 ? "#70d0ff" : "#1878e8") : "#eaf8ff"));
    });
    R(11, 11, 1, 1, "#5a3018");
    if (t >= 11 && t < 17) spark(14, 14, t - 11, "#ffffff", "#a0e8ff");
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
return pythagorean_water_wheel_8bit;
},
function(){
const ui_crafting_quality_star_8bit = (() => {
  // 品質の虹色星枠　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    for (let y = 2; y <= 18; y++) for (let x = 2; x <= 20; x++) {
      const d = Math.abs(x - 11) + Math.abs(y - 10) * 1.1;
      if (d > 9.2) continue;
      px(x, y, d > 7 ? (x + y < 21 ? "#fff0a0" : x > 11 && y > 10 ? "#b87008" : "#f8b820") : "#262458");
    }
    // 回る光条
    const a = f * TAU / 48;
    for (let k = 0; k < 4; k++) for (let r = 4; r <= 6; r++) {
      const x = Math.round(11 + Math.cos(a + k * TAU / 4) * r), y = Math.round(10 + Math.sin(a + k * TAU / 4) * r);
      if (Math.abs(x - 11) + Math.abs(y - 10) * 1.1 <= 7) px(x, y, "#5c58b0");
    }
    const rain = ["#ff5870", "#ff9c28", "#ffe830", "#58e870", "#38c8ff", "#a878ff"];
    const star = ["....#....", "...###...", "...###...", "#########", ".#######.", "..#####..", "..#####..", ".###.###.", ".#.....#."];
    star.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch !== "#") return;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(7 + i + dx, 6 + j + dy, K);
    }));
    star.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === "#") px(7 + i, 6 + j, rain[(Math.floor((i + j) / 2) + 6 - Math.floor(f / 4) % 6) % 6]);
    }));
    R(10, 9, 2, 2, "#ffffff");
    // 三つの小星
    [[5, 17], [11, 18], [17, 17]].forEach(([x, y], k) => {
      const on = Math.floor(f / 4) % 3 === k;
      for (const [dx, dy] of [[0, -2], [-2, 0], [2, 0], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) px(x + dx, y + dy, K);
      const c = on ? "#fff8b0" : "#ffc420";
      px(x, y - 1, c); px(x - 1, y, c); px(x, y, on ? "#ffffff" : "#ffe860"); px(x + 1, y, c); px(x, y + 1, on ? c : "#d88808");
    });
    const t = f % 24;
    if (t < 6) spark(18, 4, t, "#ffffff", "#ffe830");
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
return ui_crafting_quality_star_8bit;
},
function(){
const harbor_trash_skimmer_8bit = (() => {
  // 港の清掃船　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function M(x, y, rows, pal) {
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const b = Math.round(Math.sin(f * TAU / 24) * 0.6);
    // 操舵室
    R(12, 6 + b, 7, 2, "#18a8d8"); R(12, 6 + b, 7, 1, "#78e4ff");
    R(13, 8 + b, 5, 5, "#ffffff");
    R(14, 9 + b, 3, 2, "#24508c"); px(14, 9 + b, "#90d8ff");
    R(17, 3 + b, 1, 3, "#c8d4e8");
    R(16, 2 + b, 3, 2, f % 16 < 8 ? "#ff4838" : "#b01c28");
    // 双胴の船体
    M(8, 12 + b, [
      "wwwwwwwwwwwww",
      "WWWWWWWWWWWWW",
      "cccccccccccc.",
      "ccWccWccWccc.",
      "BBBBBBBBBBB..",
      ".BBB...BBBB.."
    ], { w: "#d0e0f0", W: "#ffffff", c: "#20c0e8", B: "#1468a8" });
    // 網かごベルト
    for (let i = 0; i <= 7; i++) {
      const x = 2 + i, y = 16 - i + b;
      R(x, y - 1, 2, 4, K);
    }
    for (let i = 0; i <= 7; i++) {
      const x = 2 + i, y = 16 - i + b;
      const rung = (i + 16 - Math.floor(f / 2)) % 3 === 0;
      R(x, y, 1, 2, rung ? "#58647c" : "#dce8f8");
      px(x, y - 1, "#8c9cb8");
      px(x, y + 2, "#8c9cb8");
    }
    // 拾ったごみが登る
    for (const [ph, c] of [[0, "#48d048"], [12, "#ff8830"]]) {
      const p = (f + ph) % 24;
      const i = Math.floor(p / 3);
      R(2 + i, 15 - i + b, 2, 2, c);
    }
    // 波しぶき
    for (let x = 2; x <= 20; x++) {
      const h = (x + Math.floor(f / 3)) % 4;
      R(x, h < 2 ? 18 : 19, 1, h < 2 ? 3 : 2, "#2484e8");
      px(x, h < 2 ? 18 : 19, h === 0 ? "#ffffff" : "#80d0ff");
    }
    const s = f % 12;
    if (s < 8) { dot(2, 15 - Math.floor(s / 3), "#80d0ff"); dot(4 + Math.floor(s / 4), 13 - Math.floor(s / 3), "#38a0f0"); }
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
return harbor_trash_skimmer_8bit;
},
function(){
const japanese_miso_kura_8bit = (() => {
  // 老舗の味噌蔵　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, t, core, arm) {
    dot(x, y, core);
    if (t === 2 || t === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, arm);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sw = Math.round(Math.sin(f * TAU / 48));
    M(2, 2, [
      "........hhh........",
      "......hhRRRhh......",
      "....hhRrRrRrRhh....",
      "..hhRrRrRrRrRrRhh..",
      "hhRrRrRrRrRrRrRrRhh",
      "RRRRRRRRRRRRRRRRRRR",
      "kkkkkkkkkkkkkkkkkkk"
    ], { h: "#9498bc", R: "#4a4868", r: "#2e2a44", k: "#1c1830" });
    // 白漆喰と黒腰壁
    R(4, 9, 15, 6, "#ffffff");
    R(4, 9, 15, 1, "#b8bcd0");
    R(18, 10, 1, 5, "#d0d4e4");
    R(4, 15, 15, 6, "#34283c");
    R(4, 15, 15, 1, "#e8ecf8");
    for (let x = 5; x < 19; x += 3) R(x, 16, 1, 5, "#5c4a64");
    R(10, 10, 4, 3, "#2e2a44"); R(11, 10, 1, 3, "#8890b0");
    // 暖簾の入口
    R(9, 15, 6, 6, "#1c1424");
    R(9, 15, 6, 3, "#28509c");
    px(11, 17, "#1c1424"); px(12, 16, "#ffffff"); px(10 + (Math.floor(f / 12) % 2), 18, "#28509c");
    // 杉玉
    px(6 + sw, 9, "#6a4a20"); px(6, 9, "#6a4a20");
    E(6 + sw, 12, 3.4, 3.2, K);
    E(6 + sw, 12, 2.4, 2.3, "#88a030");
    px(5 + sw, 11, "#d0e068"); px(6 + sw, 11, "#b8cc48"); px(5 + sw, 12, "#b8cc48");
    px(7 + sw, 13, "#587018"); px(8 + sw, 12, "#587018"); px(6 + sw, 14, "#587018");
    // 木桶
    R(15, 15, 6, 6, K);
    R(16, 16, 5, 5, "#d89048");
    R(16, 16, 5, 1, "#f8c880");
    R(16, 17, 5, 1, "#5a3420"); R(16, 19, 5, 1, "#5a3420");
    R(20, 18, 1, 3, "#a86430");
    const t = f % 24;
    if (t < 6) spark(17, 11, t, "#fff8c0", "#c8d4f0");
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
return japanese_miso_kura_8bit;
},
function(){
const ceramic_kintsugi_mask_8bit = (() => {
  // 金継ぎの白磁仮面　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function M(x, y, rows, pal) {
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sw = Math.round(Math.sin(f * TAU / 24));
    // 両脇の赤い房
    for (const [x, s] of [[4, -1], [18, 1]]) {
      R(x, 9, 1, 3, "#ffc830");
      R(x, 12, 1, 3, "#e82c38");
      R(x + (sw * s > 0 ? s : 0), 15, 1, 4, "#e82c38");
      px(x + (sw * s > 0 ? s : 0), 19, "#a0142c");
    }
    M(5, 2, [
      "....WWWWW....",
      "..WWWWWWWww..",
      ".WWWWWWWWWww.",
      ".WWWWWWWWWWw.",
      "WWWWWWWWWWWww",
      "WWWWWWWWWWWww",
      "WWWWWWWWWWWww",
      "WWWWWWWWWWWww",
      "WWWWWWWWWWWww",
      "WWWWWWWWWWWww",
      "WWWWWWWWWWwww",
      ".WWWWWWWWWww.",
      ".WWWWWWWWwww.",
      "..WWWWWWwww..",
      "...WWWWwww...",
      "....WWwww....",
      ".....www....."
    ], { W: "#ffffff", w: "#c4c0e0" });
    // 朱の隈取りと目と唇
    M(6, 7, [
      "RR.......RR",
      ".RRR...RRR.",
      ".KKKK.KKKK.",
      "..KK...KK..",
      "..R.....R.."
    ], { R: "#e82c38", K });
    px(11, 8, "#e82c38"); px(10, 7, "#ffbc18"); px(11, 7, "#e82c38");
    px(11, 11, "#c4c0e0"); px(11, 12, "#c4c0e0"); px(10, 13, "#c4c0e0");
    R(9, 15, 5, 1, "#e82c38"); R(10, 16, 3, 1, "#a0142c");
    // 金継ぎの稲妻線
    const crack = [[13, 2], [13, 3], [12, 4], [12, 5], [13, 5], [14, 5], [13, 6], [13, 7], [14, 8], [15, 9], [16, 10], [15, 10], [14, 11], [14, 12], [15, 13], [14, 14], [14, 15], [13, 16]];
    const h = f % 24;
    crack.forEach(([x, y], i) => {
      const d = h - i;
      px(x, y, d >= 0 && d < 2 ? "#ffffff" : d >= 2 && d < 6 ? "#fff080" : i % 2 ? "#e89c10" : "#ffbc18");
    });
    const i = Math.min(h, crack.length - 1);
    if (h < 18) for (const [dx, dy] of [[1, 0], [-1, 0]]) px(crack[i][0] + dx, crack[i][1] + dy, "#ffe468");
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
return ceramic_kintsugi_mask_8bit;
}
]);
